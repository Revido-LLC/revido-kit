import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';

describe('Kit production domain',()=>{
 it('routes only the Kit hostname to the production site and private builder',()=>{
  const config=JSON.parse(readFileSync('wrangler.production.jsonc','utf8'));
  expect(config.name).toBe('revido-kit-site-production');
  expect(config.routes).toEqual([{pattern:'kit.revido.co',custom_domain:true}]);
  expect(config.workers_dev).toBe(false);
  expect(config.preview_urls).toBe(false);
  expect(config.services).toEqual([{binding:'BUILDER',service:'revido-kit-builder-production'}]);
 });
});
