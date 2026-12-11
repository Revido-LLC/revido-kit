import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {ACTS_ON_MOUNT,FLUID_PREVIEWS} from './preview-policy';

const withPreview=new Set(registry.components.filter(component=>component.hasPreview).map(component=>component.slug));

describe('preview policy',()=>{
 it('names only components that have a preview',()=>{
  for(const slug of [...FLUID_PREVIEWS,...ACTS_ON_MOUNT])expect(withPreview.has(slug),slug).toBe(true);
 });
 it('keeps the two lists apart: a preview that acts on mount is never also given a stage',()=>{
  for(const slug of FLUID_PREVIEWS)expect(ACTS_ON_MOUNT.has(slug),slug).toBe(false);
 });
});
