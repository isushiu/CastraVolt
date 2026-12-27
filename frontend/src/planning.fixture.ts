import type { PlanningContext } from './api/planning';

const area={code:'P.108',name:'Shah Alam',estimated_evs:799,charging_points:149,evs_per_point:5.36,rating:'Medium' as const,points_to_average:0};
const site=(name:string,distance_metres:number,estimate:number)=>({name,category:'Office',latitude:3+distance_metres/1e5,longitude:101.5,distance_metres,estimate,area_name:'Shah Alam',area_rating:'Medium' as const});
export const planningFixture:PlanningContext={latitude:3.1579,longitude:101.7116,prepared:'2026-12-25',recorded_points:2,at_proposed_site:false,average_evs_per_point:6.1,
  chargers:[{name:'Tower charger',points:2,access:'public',source:'MEVnet',recorded:'1-Oct-24',distance_metres:20},{name:'Staff bay',points:5,access:'restricted',source:'Public charger listings',recorded:'25-Dec-26',distance_metres:30}],
  area:{...area,polygons:[[[[101,3],[102,3],[102,4],[101,3]]]]},
  areas:[area,{code:'P.092',name:'Sabak Bernam',estimated_evs:53,charging_points:0,evs_per_point:null,rating:'Not scored',points_to_average:null}],
  options:[site('First site',300,4),site('Second site',900,5),site('Far site',1500,6),site('Spare site',2000,7)]};
