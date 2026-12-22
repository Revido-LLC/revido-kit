import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {ACTS_ON_MOUNT,actsOnMountPreview} from './preview-policy';

const withPreview=new Set(registry.components.filter(component=>component.hasPreview).map(component=>component.slug));

describe('preview policy',()=>{
 it('names only components that have a preview',()=>{
  for(const slug of ACTS_ON_MOUNT)expect(withPreview.has(slug),slug).toBe(true);
 });
 it('falls back to the maintained set without registry metadata',()=>{
  expect(actsOnMountPreview('editable-title')).toBe(true);
  expect(actsOnMountPreview('button')).toBe(false);
  expect(actsOnMountPreview('attachment-preview',{})).toBe(true);
 });
 it('lets registry metadata override the set in both directions',()=>{
  expect(actsOnMountPreview('button',{actsOnMount:true})).toBe(true);
  expect(actsOnMountPreview('editable-title',{actsOnMount:false})).toBe(false);
 });
});
