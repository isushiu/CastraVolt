// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { shownOptions, suggestMore, wholeNumber } from './api/planning';
import { AreaDemand, OtherOptions } from './PlanningCards';
import SuggestedPoints from './SuggestedPoints';
import { planningFixture as planning } from './planning.fixture';
afterEach(cleanup);

test.each([
  [4,0,null,null,4,'4 more charging points suggested here.'],
  [4,3,null,null,1,'1 more charging point suggested here.'],
  [15,18,null,null,0,'This location already has enough charging points for the estimate.'],
  [4,0,300,6,6,'The guideline minimum is higher than the estimate, so aim for at least 6 in total.'],
  [11,1,300,6,10,'Add 5 to reach the guideline minimum, or 10 to reach the full estimate.'],
  [11,6,300,6,5,'The guideline minimum is already met. Add 5 to reach the full estimate.'],
  [4,9,300,6,0,'This location already has enough charging points for the estimate and the guideline.'],
  [1,0,1,1,1,'1 more charging point suggested here.'],
])('estimate %i with %i existing and %s bays',(estimate,existing,bays,minimum,needed,message)=>{
  expect(suggestMore(estimate,existing,bays)).toEqual({minimum,needed,message});
});
test('typed numbers are cleaned before use',()=>{
  expect([wholeNumber('',0,9),wholeNumber('0',1,9),wholeNumber('-2',0,9),wholeNumber('3.9',0,9),wholeNumber('80',0,9),wholeNumber('0',0,9)]).toEqual([null,null,null,3,9,0]);
});
test('safety distances appear only for petrol stations and R&R',()=>{
  const {rerender}=render(<SuggestedPoints estimate={2} existing={0} bays={null} category="Petrol Station"/>);
  expect(screen.getByText('at least 8 m')).toBeTruthy();
  rerender(<SuggestedPoints estimate={2} existing={0} bays={null} category="Office"/>);
  expect(screen.queryByText('at least 8 m')).toBeNull();
});
test('area card says the EV figure is an estimate and handles a map gap',()=>{
  const {rerender}=render(<AreaDemand planning={planning}/>);
  expect(screen.getByText(/They are not JPJ counts/)).toBeTruthy();expect(screen.getByText('No charger')).toBeTruthy();
  rerender(<AreaDemand planning={{...planning,area:null}}/>);
  expect(screen.getByText(/small gap in the area map/)).toBeTruthy();
});
test('options can be marked as the site only within 1 km, and undone',()=>{
  const onMine=vi.fn(),onMove=vi.fn(),props={atProposedSite:false,disabled:false,onMine,onMove};
  const {rerender}=render(<OtherOptions {...props} options={shownOptions(planning,null)} mine={null}/>);
  expect(screen.getAllByText('This is my site')).toHaveLength(2);expect(screen.queryByText('Spare site')).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'First site is my site'}));expect(onMine).toHaveBeenCalledWith(planning.options[0]);
  fireEvent.click(screen.getByRole('button',{name:'Move pin to Far site'}));expect(onMove).toHaveBeenCalledWith(planning.options[2]);
  const mine=planning.options[0];rerender(<OtherOptions {...props} options={shownOptions(planning,mine)} mine={mine}/>);
  expect(screen.queryByText('This is my site')).toBeNull();expect(screen.getByText('Spare site')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'Undo'}));expect(onMine).toHaveBeenLastCalledWith(null);
  rerender(<OtherOptions {...props} atProposedSite options={shownOptions(planning,null)} mine={null}/>);
  expect(screen.queryByText('This is my site')).toBeNull();
});
