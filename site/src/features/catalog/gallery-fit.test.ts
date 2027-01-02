import {describe,expect,it} from 'vitest';
import {fitPreview} from './gallery-fit';

const room={width:150,height:100};
describe('a preview in a small tile',()=>{
 it('keeps its real size where it fits',()=>{
  expect(fitPreview({width:120,height:40},room)).toEqual({scale:1,isTall:false,isBroad:false});
 });
 it('gets a little smaller when that is enough to show all of it',()=>{
  expect(fitPreview({width:170,height:60},room)).toEqual({scale:150/170,isTall:false,isBroad:false});
 });
 it('gets a little smaller when that is enough to show its lower edge',()=>{
  const tall=fitPreview({width:150,height:120},room);
  expect(tall).toEqual({scale:100/120,isTall:false,isBroad:false});
  expect(fitPreview({width:170,height:300},room)).toEqual({scale:150/170,isTall:true,isBroad:false});
 });
 it('is never a miniature: what is much broader keeps its real size and is cut',()=>{
  expect(fitPreview({width:300,height:100},room)).toEqual({scale:1,isTall:false,isBroad:true});
  for(let width=10;width<900;width+=10)expect(fitPreview({width,height:50},room).scale,`${width}`).toBeGreaterThanOrEqual(.8);
 });
 it('runs off the lower edge when it is too tall, at its real size',()=>{
  expect(fitPreview({width:150,height:200},room)).toEqual({scale:1,isTall:true,isBroad:false});
 });
 it('leaves a preview alone that has no size yet',()=>{
  expect(fitPreview({width:0,height:0},room)).toEqual({scale:1,isTall:false,isBroad:false});
 });
});
