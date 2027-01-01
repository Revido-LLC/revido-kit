import {describe,expect,it} from 'vitest';
import {fitPreview} from './gallery-fit';

const room={width:150,height:100};
describe('a preview in a small tile',()=>{
 it('keeps its real size where it fits',()=>{
  expect(fitPreview({width:120,height:40},room)).toEqual({scale:1,isCropped:false});
 });
 it('gets smaller until all of it is there',()=>{
  expect(fitPreview({width:300,height:100},room)).toEqual({scale:.5,isCropped:false});
  expect(fitPreview({width:150,height:200},room)).toEqual({scale:.5,isCropped:false});
 });
 it('fills the width and runs off the lower edge when it is too tall to stay readable',()=>{
  expect(fitPreview({width:300,height:500},room)).toEqual({scale:.5,isCropped:true});
 });
 it('leaves a preview alone that has no size yet',()=>{
  expect(fitPreview({width:0,height:0},room)).toEqual({scale:1,isCropped:false});
 });
});
