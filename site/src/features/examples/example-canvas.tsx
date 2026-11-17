'use client';

import {useEffect,useState} from 'react';
import {loadPreview} from './load-preview';

/** Full-width Kit example surface so viewport screenshots retain their actual width. */
export function ExampleCanvas({slug,index}:{slug:string;index:number}){
 const [content,setContent]=useState<React.ReactNode>(null);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{let active=true;setContent(null);setFailed(false);void loadPreview(slug).then(module=>{if(!active)return;const example=module?.examples[index];if(!example){setFailed(true);return}setContent(example.render())}).catch(()=>{if(active)setFailed(true)});return()=>{active=false}},[slug,index]);
 return <div data-slot="example-canvas" className="min-h-screen w-full bg-background text-foreground">{failed?'Example unavailable':content??'Loading example…'}</div>;
}
