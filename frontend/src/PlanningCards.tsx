import { MY_SITE_METRES,optionKey } from './api/planning';
import type { Area,PlanningContext,SiteOption } from './api/planning';

const why={
  High:'This area has far more EVs per charging point than average, so it looks under-served.',
  Medium:'This area is close to the average for Selangor and Kuala Lumpur.',
  Low:'This area already has more charging points for its EVs than average.',
  'Not scored':'Too few estimated EVs (under 100) to give a fair rating.',
} as const;
const order={High:0,Medium:1,Low:2,'Not scored':3} as const;
const perPoint=(area:Area)=>area.evs_per_point===null?'No charger':area.evs_per_point.toFixed(1);
const Rating=({value}:{value:Area['rating']})=><span className={`demand-tag demand-${value.split(' ')[0].toLowerCase()}`}>{value}</span>;

export function AreaDemand({planning}:{planning:PlanningContext}){
  const area=planning.area;
  const ranked=[...planning.areas].sort((a,b)=>order[a.rating]-order[b.rating]||(b.evs_per_point??Infinity)-(a.evs_per_point??Infinity));
  return <section className="planning-card" aria-labelledby="area-demand-title"><h2 id="area-demand-title">EV demand in this area</h2>
    {!area?<p>The pin falls in a small gap in the area map, so there is no rating. Move it slightly.</p>:<>
      <div className="area-heading"><strong>{area.name}</strong><Rating value={area.rating}/></div>
      <p>{why[area.rating]}</p>
      <dl className="facility-counts">
        <div><dt>Estimated EVs</dt><dd>{area.estimated_evs.toLocaleString('en')}</dd></div>
        <div><dt>Charging points, excluding known restricted</dt><dd>{area.charging_points}</dd></div>
        <div><dt>EVs per charging point</dt><dd>{perPoint(area)}</dd></div>
        <div><dt>Average for all {planning.areas.length} areas</dt><dd>{planning.average_evs_per_point.toFixed(1)}</dd></div>
        {area.points_to_average!==null&&<div><dt>Extra points for the whole area to reach average</dt><dd>{area.points_to_average}</dd></div>}
      </dl></>}
    <p className="estimate-note">EVs are estimated from state registrations, population, car ownership and income. They are not JPJ counts for this area. This rating does not change the site estimate above.</p>
    <details><summary>Compare all {planning.areas.length} areas</summary><div className="area-table" tabIndex={0} role="region" aria-label="All areas"><table>
      <thead><tr><th scope="col">Area</th><th scope="col">EVs</th><th scope="col">Points</th><th scope="col">EVs per point</th><th scope="col">Demand</th></tr></thead>
      <tbody>{ranked.map(item=><tr key={item.code} className={item.code===area?.code?'current-area':undefined}><th scope="row">{item.name}</th><td>{item.estimated_evs.toLocaleString('en')}</td><td>{item.charging_points}</td><td>{perPoint(item)}</td><td><Rating value={item.rating}/></td></tr>)}</tbody>
    </table></div></details>
  </section>;
}

type OptionProps={options:SiteOption[];atProposedSite:boolean;mine:SiteOption|null;disabled:boolean;
  onMove:(site:SiteOption)=>void;onMine:(site:SiteOption|null)=>void};

export function OtherOptions({options,atProposedSite,mine,disabled,onMove,onMine}:OptionProps){
  const canMark=(site:SiteOption)=>!atProposedSite&&!mine&&site.distance_metres<=MY_SITE_METRES;
  return <section className="planning-card" aria-labelledby="other-options-title"><h2 id="other-options-title">Other options within 3 km</h2>
    {mine&&<p className="marked-site" role="status">You marked {mine.name} as your site, so it is not listed. <button type="button" className="text-button" onClick={()=>onMine(null)}>Undo</button></p>}
    {options.length===0?<p>No proposed site without a recorded charger was found within 3 km.</p>:<>
      <ol className="site-options">{options.map((site,index)=><li key={optionKey(site)}><span className="option-number" aria-hidden="true">{index+1}</span>
        <div><strong>{site.name}</strong><span>{(site.distance_metres/1000).toFixed(2)} km from your pin · {site.category}</span>
          <span>Model estimate: <b>{site.estimate??'not available'}</b></span>
          {site.area_name&&site.area_rating&&<span>{site.area_name} area demand: {site.area_rating.toLowerCase()}</span>}</div>
        <div className="option-actions"><button type="button" className="button secondary" disabled={disabled} aria-label={`Move pin to ${site.name}`} onClick={()=>onMove(site)}>Move pin here</button>
          {canMark(site)&&<button type="button" className="text-button" aria-label={`${site.name} is my site`} onClick={()=>onMine(site)}>This is my site</button>}</div></li>)}</ol>
      {options.some(canMark)&&<p className="estimate-note">If one of these is really the place you pinned, choose “This is my site”.</p>}
      <p className="estimate-note">Site locations are from MEVnet. The numbers are model estimates of total charging points for each site. None has a recorded charger within 500 m. Check on site first, because some operators are missing from the records.</p></>}
  </section>;
}
