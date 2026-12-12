import React from 'react';

interface BookIconProps {
  className?: string;
  size?: number;
}

export const BookIcon: React.FC<BookIconProps> = ({ className = '', size = 40 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 42"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Left page - deep teal/green outline */}
    <path
      d="M5 9.5C5 7.8 6.4 6.5 8 6.5H17.5C20.8 6.5 23.5 8.8 24 11.8V34.5C23 32.3 20.5 31 17.5 31H8C6.4 31 5 29.7 5 28V9.5Z"
      fill="#FFFBF6"
      stroke="#1A8A68"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M2.5 13V31.5C2.5 33.1 3.8 34.4 5.5 34.4H17C19.8 34.4 22.3 35.6 24 37.5"
      stroke="#1A8A68"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Right page - orange outline */}
    <path
      d="M43 9.5C43 7.8 41.6 6.5 40 6.5H30.5C27.2 6.5 24.5 8.8 24 11.8V34.5C25 32.3 27.5 31 30.5 31H40C41.6 31 43 29.7 43 28V9.5Z"
      fill="#FFFBF6"
      stroke="#EB530D"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M45.5 13V31.5C45.5 33.1 44.2 34.4 42.5 34.4H31C28.2 34.4 25.7 35.6 24 37.5"
      stroke="#EB530D"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);
