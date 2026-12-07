import React from 'react';

interface AlQamarLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  darkSurface?: boolean;
}

export const AlQamarLogo: React.FC<AlQamarLogoProps> = ({
  size = 'md',
  showText = true,
  darkSurface = false,
}) => {
  const iconDim = size === 'sm' ? 36 : size === 'lg' ? 84 : 44;

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="AlQamar Cash Crescent Logo"
        className="shrink-0 drop-shadow-sm"
      >
        {/* Outer Gold Ring */}
        <circle cx="32" cy="32" r="30" fill="#C9A227" />
        <circle cx="32" cy="32" r="26.5" fill="#0B3D2E" />
        {/* Crescent Moon */}
        <path
          d="M36.5 16.5C27.9396 16.5 21 23.4396 21 32C21 40.5604 27.9396 47.5 36.5 47.5C39.25 47.5 41.83 46.78 44.06 45.52C38.68 44.82 34.5 40.22 34.5 34.65C34.5 28.61 39.4 23.71 45.44 23.71C45.63 23.71 45.82 23.72 46.01 23.73C43.54 19.39 40.29 16.5 36.5 16.5Z"
          fill="#FBF6E6"
        />
        {/* 5-point Gold Star */}
        <path
          d="M44.5 26L45.95 29.3L49.5 29.65L46.82 32.02L47.59 35.5L44.5 33.7L41.41 35.5L42.18 32.02L39.5 29.65L43.05 29.3L44.5 26Z"
          fill="#C9A227"
        />
      </svg>

      {showText && (
        <div className="flex flex-col leading-tight">
          <span
            className={`font-display font-bold tracking-tight whitespace-nowrap ${
              size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg'
            } ${darkSurface ? 'text-white' : 'text-[#0B3D2E]'}`}
          >
            AlQamar Cash
          </span>
          <span
            className={`font-urdu text-xs font-medium ${
              darkSurface ? 'text-[#E2C04D]' : 'text-[#8C6E12]'
            }`}
          >
            القمر کیش
          </span>
        </div>
      )}
    </div>
  );
};
