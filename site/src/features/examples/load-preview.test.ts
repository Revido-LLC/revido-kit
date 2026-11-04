import {describe,expect,it} from 'vitest';
import {loadPreview} from './load-preview';
describe('loadPreview',()=>{
 it('loads a single documented component example',async()=>expect((await loadPreview('badge'))?.meta.component).toBe('Badge'));
 it('rejects unknown or traversal slugs',async()=>{expect(await loadPreview('../package.json')).toBeNull();expect(await loadPreview('unknown')).toBeNull()});
});
