import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {CATEGORY_JOB,JOBS,PRIMARY_JOBS,START_HERE,assignJobs,categoryIndexHref} from './component-jobs';

const entries=registry.components as readonly {slug:string;component:string;category:string;hasPreview:boolean;composedWith?:string}[];
const primaries=entries.filter(entry=>entry.hasPreview&&!entry.composedWith);
const jobIds=new Set<string>(JOBS.map(job=>job.id));

describe('JOBS',()=>{
 it('has nine unique jobs in display order, each with a label and a blurb',()=>{
  expect(JOBS).toHaveLength(9);
  expect(jobIds.size).toBe(9);
  expect(JOBS.map(job=>job.label)).toEqual(['Take actions','Collect input','Show records','Chart and measure','Chat and assistants','Navigate','Structure a page','Give feedback and status','Layer on top']);
  for(const job of JOBS)expect(job.blurb.length).toBeGreaterThan(10);
  // Chips show the short name, so each must be present, distinct and no longer than the label.
  expect(new Set(JOBS.map(job=>job.short)).size).toBe(9);
  for(const job of JOBS){expect(job.short.length).toBeGreaterThan(0);expect(job.short.length).toBeLessThanOrEqual(job.label.length)}
 });
 it('maps every registry category to a real job',()=>{
  for(const [category,job] of Object.entries(CATEGORY_JOB))expect(jobIds.has(job),category).toBe(true);
  for(const entry of entries)expect(Object.hasOwn(CATEGORY_JOB,entry.category),entry.slug).toBe(true);
 });
});

describe('PRIMARY_JOBS',()=>{
 const slugsOf=primaries.map(entry=>entry.slug);
 it('places every primary component by hand, so a new one fails here instead of landing in the wrong job',()=>{
  expect(slugsOf.filter(slug=>!Object.hasOwn(PRIMARY_JOBS,slug))).toEqual([]);
 });
 it('names only real primary components, each with a real job',()=>{
  expect(Object.keys(PRIMARY_JOBS).filter(slug=>!slugsOf.includes(slug))).toEqual([]);
  for(const [slug,job] of Object.entries(PRIMARY_JOBS))expect(jobIds.has(job),slug).toBe(true);
 });
 it('puts the assistant and chat pieces together wherever their category was',()=>{
  for(const slug of ['chat-message-actions','typing-indicator','conversation-empty','chat-reaction-picker','attachment-preview','model-picker','editor-composer','launcher-button','work-steps','conversation','message'])expect(PRIMARY_JOBS[slug],slug).toBe('chat-and-assistants');
 });
});

describe('START_HERE',()=>{
 it('lists twelve distinct components that exist and have a preview',()=>{
  expect(START_HERE).toHaveLength(12);
  expect(new Set(START_HERE).size).toBe(12);
  for(const slug of START_HERE){
   const entry=entries.find(candidate=>candidate.slug===slug);
   expect(entry,slug).toBeDefined();
   expect(entry!.hasPreview,slug).toBe(true);
   expect(entry!.composedWith,slug).toBeUndefined();
  }
 });
});

describe('assignJobs',()=>{
 const jobs=assignJobs(entries);
 it('returns a job for every registry entry',()=>{
  expect(jobs.size).toBe(entries.length);
  for(const entry of entries)expect(jobIds.has(jobs.get(entry.slug)!),entry.slug).toBe(true);
 });
 it('gives every job at least three primary components',()=>{
  const counts=new Map<string,number>();
  for(const entry of primaries)counts.set(jobs.get(entry.slug)!,(counts.get(jobs.get(entry.slug)!)??0)+1);
  for(const job of JOBS)expect(counts.get(job.id)??0,job.id).toBeGreaterThanOrEqual(3);
 });
 it('puts a part in its parent job',()=>{
  expect(jobs.get('avatar-fallback')).toBe(jobs.get('avatar'));
  expect(jobs.get('card-action')).toBe(jobs.get('card'));
 });
 it('uses the explicit placement for primaries',()=>{
  expect(jobs.get('conversation')).toBe('chat-and-assistants');
  expect(jobs.get('bar-chart')).toBe('chart-and-measure');
  expect(jobs.get('data-table')).toBe('show-records');
  expect(jobs.get('button')).toBe('take-actions');
 });
 it('falls back to show-records for an unknown category with no parent',()=>{
  expect(assignJobs([{slug:'mystery',component:'Mystery',category:'unheard-of'}]).get('mystery')).toBe('show-records');
 });
 it('falls back to the part\'s own category when its parent does not exist, without throwing',()=>{
  const result=assignJobs([{slug:'orphan',component:'Orphan',category:'forms',composedWith:'Nonexistent'}]);
  expect(result.get('orphan')).toBe('collect-input');
 });
});

describe('categoryIndexHref',()=>{
 it('opens the index filtered to the job that category maps to, for every registry category',()=>{
  for(const category of new Set(entries.map(entry=>entry.category))){
   const href=categoryIndexHref(category);
   expect(href,category).toBe(`/components?job=${CATEGORY_JOB[category]}`);
   expect(jobIds.has(new URL(href,'https://x').searchParams.get('job')!),category).toBe(true);
  }
 });
 it('falls back to the plain index for an unknown category, including hostile input',()=>{
  expect(categoryIndexHref('unheard-of')).toBe('/components');
  expect(categoryIndexHref('__proto__')).toBe('/components');
  expect(categoryIndexHref('toString')).toBe('/components');
 });
});
