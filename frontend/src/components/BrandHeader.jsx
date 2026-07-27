import React from 'react';

// Color matched to the dark navy used in the logo image
const NAVY = '#041530';

/**
 * Modern Car Silhouette SVG
 * Replicates the elegant lines of the car in the user's logo image.
 */
export const CarLogo = ({ width = 120, color = NAVY }) => (
  <svg width={width} viewBox="0 0 300 100" xmlns="http://www.w3.org/2000/svg">
    <g fill={color}>
      {/* Main body silhouette */}
      <path d="M22 65 C20 60, 25 50, 45 42 C60 36, 100 20, 160 25 C200 28, 250 35, 275 45 C285 49, 288 55, 285 62 C280 72, 270 70, 260 70 L230 70 C225 70, 220 65, 215 65 C205 65, 200 70, 195 70 L105 70 C100 70, 95 65, 85 65 C75 65, 70 70, 65 70 L35 70 C25 70, 23 68, 22 65 Z"/>
      {/* Windows cutout (negative space) */}
      <path d="M80 43 C95 35, 130 29, 160 30 C190 31, 220 38, 240 45 L150 45 L80 43 Z" fill="#fff" />
      {/* Dynamic line effect */}
      <path d="M40 50 C100 45, 180 45, 260 55 L255 58 C180 48, 100 48, 38 53 Z" fill="#fff" />
      
      {/* Wheels */}
      <circle cx="85" cy="72" r="16" fill={color} />
      <circle cx="85" cy="72" r="8" fill="#fff" />
      <circle cx="85" cy="72" r="3" fill={color} />
      
      <circle cx="215" cy="72" r="16" fill={color} />
      <circle cx="215" cy="72" r="8" fill="#fff" />
      <circle cx="215" cy="72" r="3" fill={color} />
    </g>
  </svg>
);

export const PrintHeaderRow = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
    {/* Left Logo Side */}
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 200 }}>
      <CarLogo width={160} />
      <div style={{ 
        color: NAVY, fontSize: 18, fontWeight: '900',
        letterSpacing: '0.5px', marginTop: '-8px', fontFamily: 'sans-serif'
      }}>
        ABOUELKACIM CAR
      </div>
    </div>
    
    {/* Right Contact Details Side */}
    <div style={{ textAlign: 'center', color: '#000', fontSize: 11, fontWeight: 'bold', fontFamily: 'serif' }}>
      <p style={{ margin: '0 0 6px 0', fontSize: 13 }}>Société Abouelkacim Car</p>
      <p style={{ margin: '0 0 10px 0', fontSize: 12 }}>Nouaceur - Casablanca</p>
      <p style={{ margin: 0, fontStyle: 'italic', fontWeight: 'normal', color: '#2b7a9f' }}>
        <span style={{ color: '#000', fontStyle: 'normal', fontWeight: 'bold' }}>Téléphone : </span> 
        022-53-87-17 / 0808528520 / 
        <span style={{ color: '#000', fontStyle: 'normal', fontWeight: 'bold' }}> Email : </span>
        location.abouelkacim.car@gmail.com
      </p>
    </div>
  </div>
);
