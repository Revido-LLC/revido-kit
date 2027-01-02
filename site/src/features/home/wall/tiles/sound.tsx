'use client';

import {useEffect, useState} from 'react';
import {AudioPlayer, Card, CardContent, CardDescription, CardHeader, CardTitle} from '@revido/kit';

const SECONDS = 12;
const RATE = 8000;
/** Eight calm notes, twice. */
const NOTES = [262, 392, 330, 523, 294, 440, 349, 392];
const BEAT = .75;

function loudness(second: number) {
  const beat = Math.floor(second / BEAT);
  const age = second - beat * BEAT;
  return Math.min(1, age * 60) * Math.exp(-age * 3.2) * (.5 + .5 * Math.abs(Math.sin(beat * 1.7 + 1))) * Math.min(1, (SECONDS - second) / 1.5);
}
const PEAKS = Array.from({length: 72}, (_, index) => Math.round(loudness((index + .1) / 72 * SECONDS) * 100) / 100);

/** Made here, so the player has something to play without a file on the network. */
function melody(): Blob {
  const samples = SECONDS * RATE;
  const view = new DataView(new ArrayBuffer(44 + samples));
  const text = (at: number, value: string) => [...value].forEach((letter, index) => view.setUint8(at + index, letter.charCodeAt(0)));
  text(0, 'RIFF'); view.setUint32(4, 36 + samples, true); text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE, true); view.setUint16(32, 1, true); view.setUint16(34, 8, true);
  text(36, 'data'); view.setUint32(40, samples, true);
  for (let index = 0; index < samples; index++) {
    const second = index / RATE;
    const wave = NOTES[Math.floor(second / BEAT) % NOTES.length]! * 2 * Math.PI * second;
    view.setUint8(44 + index, 128 + Math.round(80 * loudness(second) * (.75 * Math.sin(wave) + .25 * Math.sin(2 * wave))));
  }
  return new Blob([view.buffer], {type: 'audio/wav'});
}

export function Sound() {
  const [src, setSrc] = useState('about:blank');
  useEffect(() => {
    const url = URL.createObjectURL(melody());
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, []);
  return <Card>
    <CardHeader><CardTitle><h3>Waiting room music</h3></CardTitle><CardDescription>A calm start to the visit</CardDescription></CardHeader>
    <CardContent><AudioPlayer src={src} label="Waiting room music" duration={SECONDS} peaks={PEAKS} /></CardContent>
  </Card>;
}
