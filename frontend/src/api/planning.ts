import type { components } from './schema';

export type PlanningContext=components['schemas']['PlanningContext'];
export type SiteOption=components['schemas']['SiteOption'];
export type Area=components['schemas']['Area'];
export type PinArea=components['schemas']['PinArea'];

export const SHOWN_OPTIONS=3;
// "This is my site" is only offered this close to the pin.
export const MY_SITE_METRES=1000;
export const MAX_BAYS=50000;
export const MAX_POINTS=999;

/** Whole number from a text box, or null when it is empty or below the minimum. */
export function wholeNumber(text:string,minimum:number,maximum:number){
  const value=Math.floor(Number(text));
  return text.trim()===''||!Number.isFinite(value)||value<minimum?null:Math.min(value,maximum);
}

/** 2% of parking bays, rounded up, and at least one. */
export const guidelineMinimum=(bays:number)=>Math.max(1,Math.ceil(bays*2/100));

export function suggestMore(estimate:number,existing:number,bays:number|null){
  const minimum=bays===null?null:guidelineMinimum(bays);
  const target=Math.max(estimate,minimum??0),needed=Math.max(0,target-existing);
  const toMinimum=minimum===null?null:Math.max(0,minimum-existing);
  let message=`${needed} more charging point${needed===1?'':'s'} suggested here.`;
  if(!needed)message=`This location already has enough charging points for the ${minimum===null?'estimate':'estimate and the guideline'}.`;
  else if(minimum!==null&&minimum>estimate)message=`The guideline minimum is higher than the estimate, so aim for at least ${minimum} in total.`;
  else if(toMinimum===0)message=`The guideline minimum is already met. Add ${needed} to reach the full estimate.`;
  else if(toMinimum!==null&&toMinimum<needed)message=`Add ${toMinimum} to reach the guideline minimum, or ${needed} to reach the full estimate.`;
  return{minimum,needed,message};
}

export const optionKey=(site:SiteOption)=>`${site.latitude}:${site.longitude}:${site.name}`;
export const shownOptions=(planning:PlanningContext|null,mine:SiteOption|null)=>
  (planning?.options??[]).filter(site=>!mine||optionKey(site)!==optionKey(mine)).slice(0,SHOWN_OPTIONS);
