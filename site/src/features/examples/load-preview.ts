import {previewMap} from '../../generated/preview-map';
export async function loadPreview(slug:string){
 if(!Object.hasOwn(previewMap,slug))return null;
 return previewMap[slug as keyof typeof previewMap]();
}
