import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {JOBS,type JobId} from './component-jobs';
import {COLUMNS,galleryOrder,packRows,placedSlugs,resultRows,tileOf} from './gallery-layout';
import {DEFAULT_STATE,filterComponents,toIndexComponents} from './index-model';
import {loadShowcase,type Showcase} from './showcase';

const all=toIndexComponents(registry.components as never);
const whole=all.filter(item=>!item.isPart);
const inJob=(job:JobId)=>whole.filter(item=>item.job===job);
const width=(row:{items:{tile:{span:number}}[]})=>row.items.reduce((sum,item)=>sum+item.tile.span,0);

describe('the gallery layout',()=>{
 it('places every component by hand, once, and nothing that does not exist',()=>{
  const placed=placedSlugs();
  expect([...placed].sort()).toEqual(whole.map(item=>item.slug).sort());
  expect(new Set(placed).size).toBe(placed.length);
 });
 it.each(JOBS.map(job=>job.id))('fills every row of %s exactly and gives it a height',job=>{
  const rows=packRows(inJob(job));
  expect(rows.flatMap(row=>row.items)).toHaveLength(inJob(job).length);
  for(const row of rows){
   const names=row.items.map(item=>item.component.slug).join();
   expect(width(row),names).toBe(COLUMNS);
   expect(row.rest,names).toBe(0);
   expect(row.height,names).toBeGreaterThanOrEqual(160);
  }
 });
 it('gives every component a line short enough for its tile',()=>{
  for(const item of whole){
   const {line,span}=tileOf(item);
   expect(line,item.slug).toBeTruthy();
   expect(line!.length,`${item.slug}: ${line}`).toBeLessThanOrEqual(span*12);
  }
 });
 it('has at most one poster in a group, and never the same color twice in a row',()=>{
  const posters=JOBS.map(job=>inJob(job.id).flatMap(item=>tileOf(item).poster??[]));
  for(const group of posters)expect(group.length).toBeLessThanOrEqual(1);
  const colors=posters.flat();
  expect(colors.length).toBeGreaterThan(1);
  colors.slice(1).forEach((color,index)=>expect(color).not.toBe(colors[index]));
 });
 it('puts an unknown new component after the placed ones, with a tile and a height',()=>{
  const fresh={...whole.find(item=>item.slug==='button')!,slug:'brand-new',component:'BrandNew'};
  const order=galleryOrder([fresh,...inJob('take-actions')]);
  expect(order.at(-1)!.slug).toBe('brand-new');
  expect(packRows([fresh]).map(row=>row.height>0)).toEqual([true]);
 });
 it('keeps parts out of the rows with previews, after them',()=>{
  const rows=packRows(all.filter(item=>item.job==='structure-a-page'));
  const isParts=rows.map(row=>row.items.every(item=>item.component.isPart));
  for(const row of rows)expect(new Set(row.items.map(item=>item.component.isPart)).size).toBe(1);
  expect(isParts.lastIndexOf(false)).toBeLessThan(isParts.indexOf(true));
 });
});

describe('search results',()=>{
 const found=(query:string)=>{
  const result=filterComponents(all,{...DEFAULT_STATE,query});
  if(result.mode!=='ranked')throw new Error('expected ranked');
  return result.items;
 };
 it('keeps the ranking, in even tiles',()=>{
  const items=found('date');
  const tiles=resultRows(items).flatMap(row=>row.items).filter(item=>!item.component.isPart);
  expect(tiles.map(item=>item.component.slug)).toEqual(items.filter(item=>!item.isPart).map(item=>item.slug));
  expect(new Set(tiles.map(item=>item.tile.span)).size).toBe(1);
  for(const {tile} of tiles)expect(tile.poster).toBeUndefined();
 });
 it('starts with the parts when the best match is a part',()=>{
  expect(resultRows(found('avatar fallback'))[0]!.items[0]!.component.slug).toBe('avatar-fallback');
 });
});

describe('the showcase',()=>{
 it.each(JOBS.map(job=>job.id))('only draws components of %s',async job=>{
  const slugs=inJob(job).map(item=>item.slug);
  const files:Record<JobId,()=>Promise<{showcase:Showcase}>>={'take-actions':()=>import('./showcase/actions'),'collect-input':()=>import('./showcase/input'),'show-records':()=>import('./showcase/records'),'chart-and-measure':()=>import('./showcase/charts'),'chat-and-assistants':()=>import('./showcase/chat'),navigate:()=>import('./showcase/navigate'),'structure-a-page':()=>import('./showcase/structure'),'feedback-and-status':()=>import('./showcase/feedback'),'layer-on-top':()=>import('./showcase/overlays')};
  const drawn=Object.keys((await files[job]()).showcase);
  expect(drawn.length).toBeGreaterThan(0);
  expect(drawn.filter(slug=>!slugs.includes(slug))).toEqual([]);
 },30000);
 it('has nothing for an unknown or inherited name',async()=>{
  expect(await loadShowcase('navigate','nope')).toBeNull();
  expect(await loadShowcase('navigate','toString')).toBeNull();
 });
});
