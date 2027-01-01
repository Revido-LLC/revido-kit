'use client';

import {Editor, EditorReadOnly} from '@revido/kit/editor';

const SAMPLE = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

/** A video from a video site, one from a file, and an editor that takes both. */
export function VideoPreview() {
  return <div className="flex flex-col gap-4">
    <EditorReadOnly value={{type: 'doc', content: [
      {type: 'video', attrs: {src: 'https://youtu.be/aqz-KE-bpKQ', title: 'YouTube overview', provider: 'youtube'}},
      {type: 'video', attrs: {src: SAMPLE, title: 'Uploaded video', provider: 'file'}},
    ]}} />
    <Editor aria-label="Video upload example" placeholder="Paste a video URL on a new line, or type /video" onUploadVideo={async (file, {onProgress}) => {
      for (const progress of [0, 25, 50, 75, 100]) {
        onProgress(progress);
        await new Promise(resolve => setTimeout(resolve, 150));
      }
      return {src: SAMPLE, alt: file.name};
    }} />
  </div>;
}
