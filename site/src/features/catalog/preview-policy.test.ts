import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {ACTS_ON_MOUNT,FLUID_PREVIEWS,actsOnMountPreview,isFluidPreview} from './preview-policy';

const withPreview=new Set(registry.components.filter(component=>component.hasPreview).map(component=>component.slug));

describe('preview policy',()=>{
 it('names only components that have a preview',()=>{
  for(const slug of [...FLUID_PREVIEWS,...ACTS_ON_MOUNT])expect(withPreview.has(slug),slug).toBe(true);
 });
 it('keeps the two lists apart: a preview that acts on mount is never also given a stage',()=>{
  for(const slug of FLUID_PREVIEWS)expect(ACTS_ON_MOUNT.has(slug),slug).toBe(false);
 });
 it('falls back to the maintained sets without registry metadata',()=>{
  expect(isFluidPreview('slider')).toBe(true);
  expect(isFluidPreview('button')).toBe(false);
  expect(actsOnMountPreview('editable-title')).toBe(true);
  expect(actsOnMountPreview('button')).toBe(false);
 });
 it('lets registry metadata override the sets in both directions',()=>{
  expect(isFluidPreview('button',{fluid:true})).toBe(true);
  expect(isFluidPreview('slider',{fluid:false})).toBe(false);
  expect(actsOnMountPreview('button',{actsOnMount:true})).toBe(true);
  expect(actsOnMountPreview('editable-title',{actsOnMount:false})).toBe(false);
 });
 it('treats an empty policy as no override',()=>{
  expect(isFluidPreview('slider',{})).toBe(true);
  expect(actsOnMountPreview('attachment-preview',{})).toBe(true);
 });
});
