"""Planning context around a pin: recorded chargers, area EV demand and other sites.

This is reference information beside the model. It never changes a site's estimate.
"""
from functools import lru_cache
from importlib.resources import files
import json
import math
from typing import Literal

from fastapi import APIRouter,Depends,HTTPException,Query,Request
from pydantic import BaseModel

from castravolt.account_models import User
from castravolt.auth import current_user
from castravolt.features import distance,extract_counts
from castravolt.inference import display_count
from castravolt.local_pois import load_snapshot,query_snapshot
from castravolt.locations import contains_polygon,resolve_state

router=APIRouter(prefix='/api/v1/planning',tags=['Planning context'])
SITE_METRES=100      # A charger or proposed site this close counts as the pinned place.
OPTION_METRES=3000   # How far away another site may be.
OPTION_LIMIT=4       # The page shows three; the spare replaces one marked "This is my site".
MIN_EVS=100          # Fewer estimated EVs than this is too few to rate fairly.
Rating=Literal['High','Medium','Low','Not scored']


@lru_cache
def planning_data():
    try:
        raw=files('castravolt').joinpath('resources/site_planning.json').read_text(encoding='utf-8')
        data=json.loads(raw)
        if data['schema_version']!=1 or len(data['areas'])!=33:raise ValueError()
        return data
    except Exception:raise HTTPException(503,'The planning reference data is missing or invalid.') from None


class Charger(BaseModel):
    name:str
    points:int
    access:Literal['public','restricted']
    source:str
    recorded:str
    distance_metres:float


class Area(BaseModel):
    code:str
    name:str
    estimated_evs:int
    charging_points:int
    evs_per_point:float|None
    rating:Rating
    points_to_average:int|None


class PinArea(Area):
    # GeoJSON order: longitude, latitude.
    polygons:list[list[list[tuple[float,float]]]]


class SiteOption(BaseModel):
    name:str
    category:str
    latitude:float
    longitude:float
    distance_metres:float
    estimate:int|None
    area_name:str|None
    area_rating:Rating|None


class PlanningContext(BaseModel):
    latitude:float
    longitude:float
    prepared:str
    recorded_points:int
    chargers:list[Charger]
    area:PinArea|None
    areas:list[Area]
    average_evs_per_point:float
    at_proposed_site:bool
    options:list[SiteOption]


def average_evs_per_point(areas):
    return sum(a['estimated_evs'] for a in areas)/sum(a['charging_points'] for a in areas)


def rate(area,average):
    if area['estimated_evs']<MIN_EVS:return 'Not scored'
    if not area['charging_points']:return 'High'
    ratio=area['estimated_evs']/area['charging_points']/average
    return 'High' if ratio>=2 else 'Medium' if ratio>=.75 else 'Low'


def summarise(area,average):
    rating=rate(area,average);points=area['charging_points'];evs=area['estimated_evs']
    return {'code':area['code'],'name':area['name'],'estimated_evs':round(evs),'charging_points':points,
        'evs_per_point':evs/points if points else None,'rating':rating,
        'points_to_average':None if rating=='Not scored' else max(0,math.ceil(evs/average-points))}


def find_area(areas,latitude,longitude):
    return next((a for a in areas if any(contains_polygon(longitude,latitude,p) for p in a['polygons'])),None)


def nearby(items,latitude,longitude):
    """Items with their distance from the pin, nearest first."""
    found=[(distance((latitude,longitude),(i['latitude'],i['longitude'])),i) for i in items]
    return sorted(found,key=lambda pair:pair[0])


def estimate_site(model,site):
    """The same model and 1 km facility counts as a saved-site estimate; None if unavailable."""
    if model is None:return None
    try:
        point=site['latitude'],site['longitude']
        values={**extract_counts(query_snapshot(load_snapshot(),*point),*point),
            'category':site['category'],'state':resolve_state(*point)}
        return display_count(model.predict({key:values[key] for key in model.features}))
    except (HTTPException,ValueError):return None


@router.get('',response_model=PlanningContext)
def planning_context(request:Request,latitude:float=Query(ge=-90,le=90),longitude:float=Query(ge=-180,le=180),
                     user:User=Depends(current_user)):
    resolve_state(latitude,longitude)
    data=planning_data();areas=data['areas'];average=average_evs_per_point(areas)
    chargers=[{**c,'distance_metres':d} for d,c in nearby(data['chargers'],latitude,longitude) if d<=SITE_METRES]
    sites=nearby(data['proposed_sites'],latitude,longitude)
    model=getattr(request.app.state,'prediction_model',None)
    options=[]
    for metres,site in [(d,s) for d,s in sites if SITE_METRES<d<=OPTION_METRES][:OPTION_LIMIT]:
        around=find_area(areas,site['latitude'],site['longitude'])
        options.append({**site,'distance_metres':metres,'estimate':estimate_site(model,site),
            'area_name':around and around['name'],'area_rating':around and rate(around,average)})
    area=find_area(areas,latitude,longitude)
    return {'latitude':latitude,'longitude':longitude,'prepared':data['prepared'],
        'recorded_points':sum(c['points'] for c in chargers if c['access']=='public'),'chargers':chargers,
        'area':area and {**summarise(area,average),'polygons':area['polygons']},
        'areas':[summarise(a,average) for a in areas],'average_evs_per_point':average,
        'at_proposed_site':bool(sites and sites[0][0]<=SITE_METRES),'options':options}
