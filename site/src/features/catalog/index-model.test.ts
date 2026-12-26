import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {DEFAULT_STATE,filterComponents,jobCounts,jobNeighbors,parseIndexState,railOrder,serializeIndexState,toIndexComponents,type IndexState} from './index-model';
import {JOBS} from './component-jobs';

const all=toIndexComponents(registry.components as never);
const state=(patch:Partial<IndexState>):IndexState=>({...DEFAULT_STATE,...patch});
const slugs=(items:readonly {slug:string}[])=>items.map(item=>item.slug);

const COUNT=registry.components.filter(item=>item.hasPreview).length;

describe('toIndexComponents',()=>{
 it('keeps all registry entries and marks the ones with a preview as real components',()=>{
  expect(all).toHaveLength(registry.components.length);
  expect(all.filter(item=>!item.isPart)).toHaveLength(registry.components.filter(item=>item.hasPreview).length);
 });
 it('links a part to its parent and lists the parts on the parent',()=>{
  const avatar=all.find(item=>item.slug==='avatar')!;
  const fallback=all.find(item=>item.slug==='avatar-fallback')!;
  expect(avatar.parts.map(part=>part.slug)).toContain('avatar-fallback');
  expect(fallback.parent).toEqual({slug:'avatar',name:'Avatar'});
  expect(fallback.isPart).toBe(true);
  expect(avatar.parent).toBeUndefined();
 });
 it('uses the first when-to-use line, or the description when there is none',()=>{
  const button=registry.components.find(item=>item.slug==='button')!;
  expect(all.find(item=>item.slug==='button')!.useWhen).toBe(button.whenToUse[0]);
  const bare=toIndexComponents([{slug:'x',component:'X',category:'forms',description:'About X',status:'stable',examples:[],whenToUse:[],hasPreview:true}]);
  expect(bare[0]!.useWhen).toBe('About X');
 });
 it('sorts by name, ignoring case',()=>{
  const names=all.map(item=>item.component);
  expect(names).toEqual([...names].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})||0));
 });
});

describe('parseIndexState and serializeIndexState',()=>{
 it('reads an empty query string as the default state',()=>{
  expect(parseIndexState('')).toEqual(DEFAULT_STATE);
  expect(serializeIndexState(DEFAULT_STATE)).toBe('');
 });
 it('round-trips a full state',()=>{
  const full=state({query:'date',job:'collect-input',status:'stable',showParts:true});
  const search=serializeIndexState(full);
  expect(search.startsWith('?')).toBe(true);
  expect(parseIndexState(search)).toEqual(full);
 });
 it('omits default fields',()=>{
  expect(serializeIndexState(state({job:'navigate'}))).toBe('?job=navigate');
 });
 it.each([
  ['?job=__proto__'],['?job=toString'],['?job=constructor'],['?job=nope'],['?status=x'],['?parts=maybe'],['?q=%E0%A4%A'],['?%00=%00'],
 ])('falls back to defaults and does not throw for %s',search=>{
  expect(()=>parseIndexState(search)).not.toThrow();
  const parsed=parseIndexState(search);
  expect(parsed.job).toBe('all');
  expect(parsed.status).toBe('all');
  expect(parsed.showParts).toBe(false);
 });
 it('truncates a very long query to 80 characters',()=>{
  expect(parseIndexState(`?q=${'a'.repeat(10000)}`).query).toHaveLength(80);
 });
 it('takes the first value when a key repeats',()=>{
  expect(parseIndexState('?job=navigate&job=collect-input').job).toBe('navigate');
 });
 it('treats only 1 as showing parts',()=>{
  expect(parseIndexState('?parts=1').showParts).toBe(true);
  expect(parseIndexState('?parts=true').showParts).toBe(false);
 });
});

describe('filterComponents',()=>{
 it('groups real components by job in display order and leaves parts out by default',()=>{
  const result=filterComponents(all,DEFAULT_STATE);
  if(result.mode!=='grouped')throw new Error('expected grouped');
  expect(result.total).toBe(COUNT);
  expect(result.groups.map(group=>group.job.id)).toEqual(JOBS.map(job=>job.id));
  for(const group of result.groups)for(const item of group.items){expect(item.isPart).toBe(false);expect(item.job).toBe(group.job.id)}
 });
 it('adds the parts when asked',()=>{
  const result=filterComponents(all,state({showParts:true}));
  expect(result.total).toBe(registry.components.length);
 });
 it('narrows to one job',()=>{
  const result=filterComponents(all,state({job:'collect-input'}));
  if(result.mode!=='grouped')throw new Error('expected grouped');
  expect(result.groups.map(group=>group.job.id)).toEqual(['collect-input']);
  expect(result.total).toBe(result.groups[0]!.items.length);
 });
 it('keeps a part in its parent job when that job is chosen with parts shown',()=>{
  const result=filterComponents(all,state({job:all.find(item=>item.slug==='avatar')!.job,showParts:true}));
  if(result.mode!=='grouped')throw new Error('expected grouped');
  expect(slugs(result.groups[0]!.items)).toContain('avatar-fallback');
 });
 it('filters by status',()=>{
  const result=filterComponents(all,state({status:'beta'}));
  if(result.mode!=='grouped')throw new Error('expected grouped');
  for(const group of result.groups)for(const item of group.items)expect(item.status).toBe('beta');
  expect(result.total).toBeGreaterThan(0);
 });
 it('ranks results when there is a query',()=>{
  const result=filterComponents(all,state({query:'date picker'}));
  expect(result.mode).toBe('ranked');
  if(result.mode==='ranked')expect(slugs(result.items)[0]).toBe('date-picker');
 });
 it('shows a part that matches by name even when parts are hidden, with its parent set',()=>{
  const result=filterComponents(all,state({query:'avatar fallback'}));
  if(result.mode!=='ranked')throw new Error('expected ranked');
  const part=result.items.find(item=>item.slug==='avatar-fallback');
  expect(part).toBeDefined();
  expect(part!.parent).toEqual({slug:'avatar',name:'Avatar'});
 });
 it('returns an empty ranked list when nothing matches',()=>{
  const result=filterComponents(all,state({query:'zzzz nothing here'}));
  expect(result).toEqual({mode:'ranked',items:[],total:0});
 });
 it('applies job and status together with a query',()=>{
  const result=filterComponents(all,state({query:'date',job:'collect-input',status:'stable'}));
  if(result.mode!=='ranked')throw new Error('expected ranked');
  for(const item of result.items){expect(item.job).toBe('collect-input');expect(item.status).toBe('stable')}
 });
});

describe('jobCounts',()=>{
 it('sums to the total for the default state',()=>{
  const counts=jobCounts(all,DEFAULT_STATE);
  expect(counts.all).toBe(COUNT);
  expect(JOBS.reduce((sum,job)=>sum+counts[job.id],0)).toBe(COUNT);
 });
 it('ignores the chosen job but respects the query',()=>{
  const base=jobCounts(all,DEFAULT_STATE);
  const withJob=jobCounts(all,state({job:'navigate'}));
  expect(withJob).toEqual(base);
  const narrowed=jobCounts(all,state({query:'date'}));
  expect(narrowed.all).toBeLessThan(base.all);
  for(const job of JOBS)expect(narrowed[job.id]).toBeLessThanOrEqual(base[job.id]);
 });
 it('counts parts when they are shown',()=>{
  expect(jobCounts(all,state({showParts:true})).all).toBe(registry.components.length);
 });
});

describe('railOrder',()=>{
 const groups=railOrder(all);
 it('has the nine jobs in display order and every entry once',()=>{
  expect(groups.map(group=>group.job.id)).toEqual(JOBS.map(job=>job.id));
  const slugsOfAll=groups.flatMap(group=>group.entries.map(entry=>entry.slug));
  expect(slugsOfAll).toHaveLength(registry.components.length);
  expect(new Set(slugsOfAll).size).toBe(registry.components.length);
 });
 it('sorts the real components of a job by name and follows each with its parts',()=>{
  for(const group of groups){
   const real=group.entries.filter(entry=>!entry.isPart).map(entry=>entry.component);
   expect(real).toEqual([...real].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})));
   let parent='';
   for(const entry of group.entries){
    if(!entry.isPart)parent=entry.slug;
    else expect(entry.parent?.slug===parent||group.entries.some((other,index)=>other.slug===entry.parent?.slug&&index<group.entries.indexOf(entry)),entry.slug).toBe(true);
   }
  }
 });
 it('keeps every part in its parent job, directly after the parent or a sibling part',()=>{
  for(const group of groups)for(const [index,entry] of group.entries.entries()){
   if(!entry.isPart)continue;
   expect(entry.job,entry.slug).toBe(group.job.id);
   const before=group.entries[index-1]!;
   expect(before.slug===entry.parent?.slug||before.parent?.slug===entry.parent?.slug,entry.slug).toBe(true);
  }
 });
});

describe('jobNeighbors',()=>{
 const entries=railOrder(all);
 it('follows a parent with its first part',()=>{
  const around=jobNeighbors(all,'avatar')!;
  const avatar=all.find(item=>item.slug==='avatar')!;
  expect(around.next!.slug).toBe(avatar.parts[0]!.slug);
  expect(around.prev!.job).toBe(avatar.job);
 });
 it('moves from a parent\'s last part to the next real component of the job',()=>{
  const avatar=all.find(item=>item.slug==='avatar')!;
  const last=avatar.parts.at(-1)!.slug;
  const group=entries.find(g=>g.job.id===avatar.job)!;
  const index=group.entries.findIndex(entry=>entry.slug===last);
  expect(jobNeighbors(all,last)!.next?.slug).toBe(group.entries[index+1]?.slug);
 });
 it('has no previous link on the first entry of every job and no next link on the last',()=>{
  for(const group of entries){
   expect(jobNeighbors(all,group.entries[0]!.slug)!.prev,group.job.id).toBeNull();
   expect(jobNeighbors(all,group.entries.at(-1)!.slug)!.next,group.job.id).toBeNull();
  }
 });
 it('never crosses jobs, and every neighbour exists',()=>{
  let links=0;
  for(const item of all){
   const around=jobNeighbors(all,item.slug)!;
   expect(around.job.id).toBe(item.job);
   for(const other of [around.prev,around.next]){
    if(!other)continue;
    links++;
    expect(other.job,item.slug).toBe(item.job);
    expect(all.some(candidate=>candidate.slug===other.slug),item.slug).toBe(true);
   }
  }
  expect(links).toBe(2*registry.components.length-2*JOBS.length);
 });
 it('returns null for an unknown slug',()=>{
  expect(jobNeighbors(all,'nope')).toBeNull();
  expect(jobNeighbors(all,'__proto__')).toBeNull();
 });
});
