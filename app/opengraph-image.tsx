import { ImageResponse } from 'next/og';

export const alt = 'PracXAM: medicine and dentistry entry prep for UCAT, MMI and Casper';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Site-wide share image. Pages without their own inherit it.
export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', background: '#FAF8F3', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, fontFamily: 'serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 64, height: 64, background: '#16181D', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <div style={{ position: 'absolute', width: 8, height: 36, background: '#fff', borderRadius: 4 }} />
            <div style={{ position: 'absolute', width: 36, height: 8, background: '#fff', borderRadius: 4 }} />
            <div style={{ position: 'absolute', top: 8, right: 8, width: 13, height: 13, background: '#3FC18F', borderRadius: 7 }} />
          </div>
          <div style={{ fontSize: 44, fontWeight: 700, color: '#16181D', fontFamily: 'sans-serif' }}>PracXAM</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 76, lineHeight: 1.05, color: '#16181D', fontWeight: 600 }}>Medicine and dentistry entry prep.</div>
          <div style={{ fontSize: 76, lineHeight: 1.05, color: '#0F7B57', fontWeight: 600 }}>UCAT. MMI. Casper.</div>
        </div>
        <div style={{ fontSize: 30, color: '#4A4F59', fontFamily: 'sans-serif' }}>
          Australia · New Zealand · UK
        </div>
      </div>
    ),
    size,
  );
}
