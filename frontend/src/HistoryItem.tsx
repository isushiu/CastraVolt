import type { Prediction } from './api/projects';

const PLACES = [
  ['nearby_parking_count','Parking areas'],
  ['nearby_petrol_count','Petrol stations'],
  ['nearby_office_count','Offices'],
  ['nearby_transit_count','Transit stations'],
  ['nearby_hospital_count','Hospitals'],
  ['nearby_hotel_count','Hotels'],
  ['nearby_university_count','Universities'],
  ['nearby_mall_count','Malls'],
] as const;

export default function HistoryItem({item}:{item:Prediction}){
  const saved = item.input_snapshot as {
    site?: {latitude?:number;longitude?:number};
    features?: Record<string,number|string>;
  };
  const features = saved.features ?? {};
  const places = PLACES.filter(([key]) => features[key] !== undefined);
  const when = new Date(item.created_at).toLocaleString('en-MY',{dateStyle:'medium',timeStyle:'short'});

  return <article className="history-item">
    <div className="history-top">
      <h3><strong>{item.displayed_total}</strong> total charging points</h3>
      <span>{when}</span>
    </div>
    {features.category&&<p>Site category: {features.category}</p>}

    {places.length>0&&<>
      <h4>Places within 1 km used for this estimate</h4>
      <dl className="history-places">
        {places.map(([key,label])=><div key={key}><dt>{label}</dt><dd>{features[key]}</dd></div>)}
      </dl>
    </>}

    <details>
      <summary>Technical details</summary>
      <p>Result before rounding: {item.raw_estimate.toFixed(4)}. Rounded to the nearest whole number, with a minimum of one.</p>
      {saved.site?.latitude!==undefined&&saved.site.longitude!==undefined&&
        <p>Pin: {saved.site.latitude.toFixed(5)}, {saved.site.longitude.toFixed(5)}</p>}
      {item.adoption_reference_year!=null&&item.adoption_value!=null&&
        <p>Legacy adoption context: {item.adoption_reference_year} · {item.adoption_value} registrations</p>}
      <p>Model: {item.model_version}{item.experimental&&' (research prototype)'}</p>
      <p>Place-counting rules: {item.extraction_rule_version}</p>
    </details>
  </article>;
}