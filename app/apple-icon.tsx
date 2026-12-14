import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', background: '#16181D', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', width: 20, height: 96, background: '#fff', borderRadius: 10 }} />
        <div style={{ position: 'absolute', width: 96, height: 20, background: '#fff', borderRadius: 10 }} />
        <div style={{ position: 'absolute', top: 24, right: 24, width: 36, height: 36, background: '#3FC18F', borderRadius: 18 }} />
      </div>
    ),
    size,
  );
}
