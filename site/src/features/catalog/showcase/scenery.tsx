/** A drawn view for everything that shows a picture: no photo to load, and no person in it. */
export function Scenery({tone = 'day'}: {tone?: 'day' | 'dusk'}) {
  const [sky, sun, far, near, ground] = tone === 'day' ? ['#cfe6f5', '#fff3c4', '#8fb3a8', '#4f8070', '#2c5547'] : ['#f6c9a8', '#fff0d6', '#b98a94', '#6f5573', '#3b3050'];
  return <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="h-full w-full">
    <rect width="400" height="260" fill={sky} /><circle cx="292" cy="74" r="30" fill={sun} />
    <path d="M0 176 L70 104 L122 150 L196 66 L268 148 L322 108 L400 170 V260 H0Z" fill={far} />
    <path d="M0 214 L86 150 L160 204 L236 140 L330 206 L400 176 V260 H0Z" fill={near} />
    <path d="M0 236 C90 210 170 250 260 226 S370 224 400 232 V260 H0Z" fill={ground} />
  </svg>;
}
