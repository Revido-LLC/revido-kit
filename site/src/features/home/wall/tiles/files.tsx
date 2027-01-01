'use client';

import {useEffect, useState} from 'react';
import {AttachmentList, Card, CardContent, CardHeader, CardTitle, FileDropZone, type AttachmentItem} from '@revido/kit';

const START: AttachmentItem[] = [
  {id: 'route', name: 'ridge-walk.pdf', type: 'application/pdf', size: 2_410_000, status: 'ready'},
  {id: 'photo', name: 'sunrise-hut.jpg', type: 'image/jpeg', size: 4_820_000, status: 'uploading', progress: 64},
];

export function Files() {
  const [items, setItems] = useState(START);
  const isUploading = items.some(({status}) => status === 'uploading');
  // Nothing leaves the browser: this only shows what an upload looks like.
  useEffect(() => {
    if (!isUploading || items === START) return;
    const timer = setInterval(() => setItems(all => all.map(item => {
      if (item.status !== 'uploading') return item;
      const progress = (item.progress ?? 0) + 9;
      return progress >= 100 ? {...item, status: 'ready', progress: undefined} : {...item, progress};
    })), 160);
    return () => clearInterval(timer);
  }, [isUploading, items]);
  return <Card>
    <CardHeader><CardTitle><h3>Photos and maps</h3></CardTitle></CardHeader>
    <CardContent className="flex flex-1 flex-col gap-3">
      <FileDropZone className="flex-1 justify-center" label="Add to this route" onFiles={files => setItems(all => [...all, ...files.map((file, index): AttachmentItem => ({id: `${file.name}-${all.length + index}`, name: file.name, type: file.type, size: file.size, status: 'uploading', progress: 4}))])} />
      <AttachmentList aria-label="Files of this route" items={items} maxVisible={4} onRemove={id => setItems(all => all.filter(item => item.id !== id))} />
    </CardContent>
  </Card>;
}
