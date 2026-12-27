from types import SimpleNamespace
import pytest
from fastapi import HTTPException
from castravolt import planning
from test_accounts import account_settings,client,post
from test_projects import login

UITM={'latitude':3.068690,'longitude':101.499598}


def test_reference_data_is_consistent():
    data=planning.planning_data()
    assert len(data['areas'])==33
    assert round(sum(a['estimated_evs'] for a in data['areas']))==15967
    assert all(c['points']>0 and c['access'] in {'public','restricted'} for c in data['chargers'])
    for site in data['proposed_sites']:
        assert planning.nearby(data['chargers'],site['latitude'],site['longitude'])[0][0]>500


@pytest.mark.parametrize('evs,points,expected',[(99,1,'Not scored'),(100,0,'High'),(200,10,'High'),(199,10,'Medium'),(75,10,'Not scored'),(150,20,'Medium'),(149,20,'Low')])
def test_rating_boundaries(evs,points,expected):
    assert planning.rate({'estimated_evs':evs,'charging_points':points},10)==expected


def test_context_requires_sign_in_and_uses_the_loaded_model(client,account_settings):
    path='/api/v1/planning?latitude=3.068690&longitude=101.499598'
    assert client.get(path).status_code==401
    login(client,account_settings)
    data=client.get(path).json()
    assert data['recorded_points']==0 and data['chargers']==[] and data['at_proposed_site'] is False
    assert data['area']['name']=='Shah Alam' and data['area']['rating']=='Medium' and data['area']['polygons']
    assert len(data['areas'])==33
    assert [(o['name'],o['estimate']) for o in data['options'][:3]]==[
        ('UiTM Shah Alam Sports Complex',4),('Universiti Teknologi MARA (UiTM) Shah Alam',4),('PETRONAS FAS Federal Highway 1',2)]
    assert all(100<o['distance_metres']<=3000 for o in data['options'])
    client.app.state.prediction_model=None
    assert all(o['estimate'] is None for o in client.get(path).json()['options'])
    assert client.get('/api/v1/planning?latitude=5.4&longitude=100.3').status_code==422


def test_restricted_chargers_are_listed_but_not_counted(monkeypatch):
    data=planning.planning_data();here={**UITM,'name':'Here','source':'fixture','recorded':'1-Jan-26'}
    monkeypatch.setattr(planning,'planning_data',lambda:{**data,'proposed_sites':[],'chargers':[
        {**here,'points':3,'access':'public'},{**here,'points':5,'access':'restricted'},
        {**here,'latitude':UITM['latitude']+.0010,'points':7,'access':'public'}]})
    request=SimpleNamespace(app=SimpleNamespace(state=SimpleNamespace(prediction_model=None)))
    result=planning.planning_context(request,**UITM,user=None)
    assert result['recorded_points']==3 and len(result['chargers'])==2 and result['options']==[]


def test_missing_reference_data_is_reported(monkeypatch):
    planning.planning_data.cache_clear()
    monkeypatch.setattr(planning.json,'loads',lambda raw:{'schema_version':1,'areas':[]})
    with pytest.raises(HTTPException) as error:planning.planning_data()
    assert error.value.status_code==503
    planning.planning_data.cache_clear()
