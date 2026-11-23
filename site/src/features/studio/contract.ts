export interface StudioManifest {apiVersion:1;kitVersion:string;catalogHash:string;kitDocsHash?:string;studioBuildId:string;modulePath:string;integrity:string;seedIds:string[];componentSlugs:string[]}
export interface StudioManifestOptions { allowKitVersionDrift?: boolean; expectedDocsHash?: string }
export function parseStudioManifest(input: unknown, expectedKitVersion: string, options?: StudioManifestOptions): StudioManifest {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid studio manifest');
  const v = input as Record<string, unknown>;
  const ids = (x: unknown): x is string[] => Array.isArray(x) && x.length <= 120 && x.every(a => typeof a === 'string' && /^[a-z0-9-]{1,80}$/.test(a)) && new Set(x).size === x.length;
  const kitVersion = typeof v.kitVersion === 'string' ? v.kitVersion : '';
 const versionOk = options?.allowKitVersionDrift === true ? /^\d+\.\d+\.\d+$/.test(kitVersion) : kitVersion === expectedKitVersion;
 if (v.kitDocsHash !== undefined && (typeof v.kitDocsHash !== 'string' || !/^[a-f0-9]{64}$/.test(v.kitDocsHash))) throw new Error('Invalid Kit docs hash');
 if (options?.expectedDocsHash && v.kitDocsHash !== options.expectedDocsHash) throw new Error('Studio Kit artifact differs from this catalog');
 if (v.apiVersion !== 1 || !versionOk || typeof v.catalogHash !== 'string' || !/^[a-f0-9]{64}$/.test(v.catalogHash) || typeof v.studioBuildId !== 'string' || !/^[a-f0-9]{40,64}$/.test(v.studioBuildId) || typeof v.modulePath !== 'string' || !v.modulePath.startsWith(`/studio-assets/releases/${v.studioBuildId}/`) || !/^\/studio-assets\/releases\/[a-f0-9]{40,64}\/[a-zA-Z0-9._/-]+\.js$/.test(v.modulePath) || v.modulePath.includes('..') || typeof v.integrity !== 'string' || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(v.integrity) || !ids(v.seedIds) || !ids(v.componentSlugs)) throw new Error('Incompatible studio manifest');
  return {apiVersion:1,kitVersion,catalogHash:v.catalogHash,...(typeof v.kitDocsHash==='string'?{kitDocsHash:v.kitDocsHash}:{}),studioBuildId:v.studioBuildId,modulePath:v.modulePath,integrity:v.integrity,seedIds:[...v.seedIds],componentSlugs:[...v.componentSlugs]};
}
