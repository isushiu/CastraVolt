import { suggestMore } from './api/planning';

type Props={estimate:number;existing:number;bays:number|null;category:string};

/** Compares the model's estimate with what is already there and the parking guideline. */
export default function SuggestedPoints({estimate,existing,bays,category}:Props){
  const {minimum,needed,message}=suggestMore(estimate,existing,bays);
  return <div className="suggested-points">
    <dl className="suggested-numbers">
      <div><dt>Initial estimate</dt><dd>{estimate}</dd></div>
      <div><dt>Existing here</dt><dd>{existing}</dd></div>
      <div className="suggested-more"><dt>More suggested</dt><dd>{needed}</dd></div>
    </dl>
    <p className="suggested-message">{message}</p>
    {minimum!==null&&bays!==null&&<p className="estimate-note">Guideline minimum: <strong>{minimum}</strong> (2% of {bays.toLocaleString('en')} bays). The 2% figure comes from the PLANMalaysia guideline for EV charging bays. Existing buildings may be allowed to follow demand instead, so check with the local council.</p>}
    {/^Petrol|^R&R/.test(category)&&<details><summary>Safety distances for petrol stations and R&amp;R</summary>
      <dl className="facility-counts">
        <div><dt>From fuel dispensers</dt><dd>at least 8 m</dd></div>
        <div><dt>From refilling points and vent pipes</dt><dd>at least 12 m</dd></div>
        <div><dt>From oil tanker parking</dt><dd>at least 6 m</dd></div>
        <div><dt>Clear space on the left and right of the bay</dt><dd>2.5 m</dd></div>
        <div><dt>To a fire hydrant</dt><dd>90 m or less</dd></div>
      </dl><p className="estimate-note">From PLANMalaysia Melaka slides on the guideline, March 2024. The map cannot check these.</p></details>}
  </div>;
}
