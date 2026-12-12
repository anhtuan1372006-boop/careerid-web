import React from 'react';

interface BrushUnderlineProps {
  color?: 'mint' | 'orange';
  className?: string;
}

export const BrushUnderline: React.FC<BrushUnderlineProps> = ({
  color = 'mint',
  className = '',
}) => {
  const strokeColor = color === 'mint' ? '#88E9D6' : '#F48B4A';
  const strokeColor2 = color === 'mint' ? '#6EE0CB' : '#EB530D';
  return (
    <svg
      viewBox="0 0 260 14"
      fill="none"
      preserveAspectRatio="none"
      className={`block w-full h-[10px] ${className}`}
      aria-hidden="true"
    >
      <path
        d="M3 10.5C58 5.2 170 2.5 257 6.8"
        stroke={strokeColor}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M12 11.5C75 7.4 176 5.2 248 8.2"
        stroke={strokeColor2}
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
};
