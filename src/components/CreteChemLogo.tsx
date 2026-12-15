'use client';

import React from 'react';

interface CreteChemLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  tagline?: string;
}

export function CreteChemLogo({
  variant = 'light',
  compact = false,
  tagline = 'We Understand Concrete',
}: CreteChemLogoProps) {
  const isDark = variant === 'dark';

  return (
    <span className={`cc-logo ${compact ? 'cc-logo--compact' : ''}`}>
      <svg
        className="cc-logo__mark"
        viewBox="0 0 112 88"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={`ccRed-${variant}`}
            x1="10"
            y1="10"
            x2="72"
            y2="78"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F01E28" />
            <stop offset="100%" stopColor="#C8101A" />
          </linearGradient>
          <linearGradient
            id={`ccGold-${variant}`}
            x1="42"
            y1="8"
            x2="104"
            y2="78"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFC11E" />
            <stop offset="100%" stopColor="#E59000" />
          </linearGradient>
        </defs>
        <g transform="translate(41 44) rotate(45)">
          <path
            d="M 22 -12 L 22 -16 C 22 -19.3 19.3 -22 16 -22 L -16 -22 C -19.3 -22 -22 -19.3 -22 -16 L -22 16 C -22 19.3 -19.3 22 -16 22 L 16 22 C 19.3 22 22 19.3 22 16 L 22 10"
            stroke={`url(#ccRed-${variant})`}
            strokeWidth="10.5"
            strokeLinecap="butt"
            strokeLinejoin="round"
          />
        </g>
        <g transform="translate(71 44) rotate(45)">
          <path
            d="M 10 -22 L -16 -22 C -19.3 -22 -22 -19.3 -22 -16 L -22 16 C -22 19.3 -19.3 22 -16 22 L 16 22 C 19.3 22 22 19.3 22 16 L 22 -10"
            stroke={`url(#ccGold-${variant})`}
            strokeWidth="10.5"
            strokeLinecap="butt"
            strokeLinejoin="round"
          />
        </g>
        <g transform="translate(41 44) rotate(45)">
          <path
            d="M 22 -12 L 22 -16 C 22 -19.3 19.3 -22 16 -22 L 6 -22"
            stroke={`url(#ccRed-${variant})`}
            strokeWidth="10.5"
            strokeLinecap="butt"
            strokeLinejoin="round"
          />
        </g>
      </svg>

      <span className="cc-logo__text">
        <span className="cc-logo__brand">
          <span className="cc-logo__crete">Crete</span>
          <span className="cc-logo__chem">Chem</span>
        </span>
        {!compact && (
          <span
            className="cc-logo__tagline"
            style={{ color: isDark ? '#F5B82E' : '#475569' }}
          >
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
