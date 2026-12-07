import React, { useEffect, useState } from 'react';

interface TemplePlateVisualProps {
  imageUrl?: string | null;
  alt: string;
  title: string;
  subtitle?: string | null;
  architecturalStyle?: string | null;
  className?: string;
}

export const TemplePlateVisual: React.FC<TemplePlateVisualProps> = ({
  imageUrl,
  alt,
  title,
  subtitle,
  architecturalStyle,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  const isHampiFrame = imageUrl?.includes('temple_virupaksha_hampi');

  if (imageUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#1C1917] ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
            isHampiFrame ? 'scale-[1.12] object-[50%_38%]' : 'object-center'
          }`}
        />
      </div>
    );
  }

  // Museum architectural elevation plate fallback for records without photographs yet
  const styleLower = (architecturalStyle || '').toLowerCase();
  const isNagara = styleLower.includes('nagara') || styleLower.includes('kalinga');
  const isVesara = styleLower.includes('vesara') || styleLower.includes('hoysala');

  return (
    <div
      className={`relative flex flex-col items-center justify-between overflow-hidden bg-[#1D1916] p-6 text-[#EFECE6] ${className}`}
      aria-label={alt}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 35%, rgba(181,137,56,0.35), transparent 68%)',
        }}
      />
      <div className="relative z-10 flex w-full items-center justify-between text-[11px] font-mono tracking-widest text-[#B58938]">
        <span>ARCHIVAL ELEVATION PLATE</span>
        <span>{isNagara ? 'NAGARA' : isVesara ? 'VESARA' : 'DRAVIDA'}</span>
      </div>

      {/* Bespoke geometric temple shikhara/vimana architectural elevation drawing */}
      <svg
        viewBox="0 0 240 150"
        className="relative z-10 my-2 h-32 w-full max-w-[220px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <line x1="20" y1="134" x2="220" y2="134" stroke="#B58938" strokeOpacity="0.6" strokeWidth="1" />
        <rect x="38" y="120" width="164" height="14" stroke="#D6C7A9" strokeOpacity="0.45" strokeWidth="1" />
        <rect x="56" y="106" width="128" height="14" stroke="#D6C7A9" strokeOpacity="0.55" strokeWidth="1" />

        {isNagara ? (
          <>
            <path
              d="M78 106 C82 70, 96 42, 120 20 C144 42, 158 70, 162 106 Z"
              stroke="#B58938"
              strokeWidth="1.25"
            />
            <path
              d="M94 106 C97 78, 106 54, 120 34 C134 54, 143 78, 146 106"
              stroke="#D6C7A9"
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />
            <ellipse cx="120" cy="18" rx="11" ry="4" stroke="#B58938" strokeWidth="1.2" />
            <line x1="120" y1="8" x2="120" y2="14" stroke="#B58938" strokeWidth="1.2" />
          </>
        ) : isVesara ? (
          <>
            <polygon points="68,106 84,84 156,84 172,106" stroke="#B58938" strokeWidth="1.1" />
            <polygon points="82,84 96,64 144,64 158,84" stroke="#B58938" strokeWidth="1.1" />
            <polygon points="96,64 108,44 132,44 144,64" stroke="#B58938" strokeWidth="1.1" />
            <polygon points="108,44 120,24 132,44" stroke="#D6C7A9" strokeOpacity="0.7" strokeWidth="1" />
            <line x1="120" y1="14" x2="120" y2="24" stroke="#B58938" strokeWidth="1.2" />
          </>
        ) : (
          <>
            <rect x="74" y="88" width="92" height="18" stroke="#B58938" strokeWidth="1.1" />
            <rect x="84" y="70" width="72" height="18" stroke="#B58938" strokeWidth="1.1" />
            <rect x="94" y="54" width="52" height="16" stroke="#B58938" strokeWidth="1.1" />
            <rect x="104" y="40" width="32" height="14" stroke="#D6C7A9" strokeOpacity="0.65" strokeWidth="1" />
            <path d="M106 40 C106 28, 134 28, 134 40 Z" stroke="#B58938" strokeWidth="1.2" />
            <line x1="120" y1="20" x2="120" y2="28" stroke="#B58938" strokeWidth="1.2" />
          </>
        )}
        <rect x="110" y="106" width="20" height="28" stroke="#D6C7A9" strokeOpacity="0.55" strokeWidth="1" />
      </svg>

      <div className="relative z-10 w-full border-t border-stone-800 pt-3">
        <p className="truncate font-serif text-base font-medium text-[#FAF8F4]">{title}</p>
        {subtitle && <p className="truncate text-xs text-stone-400">{subtitle}</p>}
      </div>
    </div>
  );
};
