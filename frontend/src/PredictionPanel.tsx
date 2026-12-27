import { ArrowRight,Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { Prediction } from './api/projects';

type Props = {
  result: Prediction|null;
  ready: boolean;
  busy: boolean;
  error: string;
  onPredict: () => void;
  projectId: string;
  blockedReason?: string;
  poiOnly?: boolean;
  children?: ReactNode;
};


function EstimateResult({result,projectId,children}:{result:Prediction;projectId:string;children?:ReactNode}){
  const saved = result.input_snapshot as {
    site?: {latitude?:number;longitude?:number};
    features?: {category?:string};
  };
  
  const category = saved.features?.category;
  
  return <div className="prediction-result" role="status">
    <div className="estimate-columns">
      <div>
        <div className="prediction-number">
          <Zap size={26}/>
          <strong>{result.displayed_total}</strong>
          <span>total planned<br/>charging points</span>
        </div>
        <p className="estimate-note">Saved to this site’s prediction history.</p>
        <Link className="back-link" to={`/projects/${projectId}`}>View site history <ArrowRight size={15}/></Link>
      </div>

            <div>{children}</div>
    </div>

        <details className="estimate-steps">
      <summary>How this estimate was made</summary>
      <ol>
        <li>We count eight types of places within 1 km of your pin, using OpenStreetMap data: malls, petrol stations, hotels, offices, transit stations, universities, hospitals and parking areas.</li>
        <li>The model {category?`combines those counts with your site category (${category})`:'uses those counts'}, based on patterns in MEVnet planning data.</li>
        <li>We subtract the existing charging points to show how many more are suggested. If you enter parking bays, we also check the 2% guideline minimum.</li>
      </ol>
      <p className="estimate-note">Not included: EV registrations, traffic, grid capacity, land and cost. Use this as a starting point, not a final decision.</p>
    </details>

    <details>
      <summary>Technical details</summary>
      <p>Result before rounding: {result.raw_estimate.toFixed(4)}. Rounded to the nearest whole number, with a minimum of one.</p>
      {saved.site?.latitude!==undefined&&saved.site.longitude!==undefined&&
        <p>Pin: {saved.site.latitude.toFixed(5)}, {saved.site.longitude.toFixed(5)}</p>}
      <p>Model: {result.model_version}</p>
      <p>Estimated: {new Date(result.created_at).toLocaleString()}</p>
    </details>
  </div>;
}

export default function PredictionPanel({result,ready,busy,error,onPredict,projectId,blockedReason,poiOnly=false,children}:Props){
  return <section className="prediction-panel" aria-label="Charging-point estimate">
    <div className="prediction-heading">
      <div><span className="eyebrow">PLANNING OUTPUT</span><h2>Charging-point estimate</h2></div>
      <span className="experimental-badge">{poiOnly?'POI-only trial':'Research prototype'}</span>
    </div>
    <p className="prediction-warning">{poiOnly
      ?'This trial uses only eight POI counts within 1 km. Category and state are excluded. Its evaluation MAE was worse than the always-three baseline.'
      :'Estimates follow patterns in MEVnet planning data. Site category strongly influences results; accuracy is limited, especially for larger sites.'}</p>

    {result
      ?<EstimateResult result={result} projectId={projectId}>{children}</EstimateResult>
      :<div className="prediction-empty"><Zap size={24}/><p>{ready
        ?'Your saved site context is ready. Generate an estimate when you’re ready.'
        :blockedReason||'Save your site and prepare its context to enable an estimate.'}</p></div>}

    {error&&<p role="alert" className="auth-error">{error}</p>}
    <button className="button primary" disabled={!ready||busy} onClick={onPredict}>
      {busy?'Generating estimate…':result?'Generate another estimate':'Generate estimate'}<ArrowRight size={16}/>
    </button>
    <p className="prediction-footnote">This estimates total site capacity. Installation design and grid capacity require separate assessment.</p>
  </section>;
}
