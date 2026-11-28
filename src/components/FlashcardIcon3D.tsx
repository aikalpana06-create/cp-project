import React from 'react';
import type { FlashcardIconType } from '../types/mentor';

interface FlashcardIcon3DProps {
  type?: FlashcardIconType;
}

export const FlashcardIcon3D: React.FC<FlashcardIcon3DProps> = ({
  type = 'algorithm',
}) => {
  return (
    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-white to-[#EEF2FF] border border-white shadow-[0_10px_22px_-10px_rgba(79,70,229,0.35),inset_0_1px_0_#FFFFFF] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 40 40" className="w-8 h-8" aria-hidden="true">
        <defs>
          <linearGradient id="tileTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id="indigoFacet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
          <linearGradient id="mintFacet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>

        {type === 'algorithm' && (
          <>
            <path d="M20 5 L33 12.5 L20 20 L7 12.5 Z" fill="url(#tileTop)" />
            <path d="M7 12.5 L20 20 L20 34 L7 26.5 Z" fill="url(#indigoFacet)" />
            <path d="M33 12.5 L20 20 L20 34 L33 26.5 Z" fill="#3730A3" />
            <circle cx="20" cy="12.5" r="3" fill="url(#mintFacet)" />
          </>
        )}

        {type === 'architecture' && (
          <>
            <path d="M20 6 L32 12 L20 18 L8 12 Z" fill="url(#indigoFacet)" />
            <path d="M8 17 L20 23 L32 17 L32 22 L20 28 L8 22 Z" fill="url(#mintFacet)" />
            <path d="M8 25 L20 31 L32 25 L32 30 L20 36 L8 30 Z" fill="#0F172A" opacity="0.85" />
          </>
        )}

        {type === 'interview' && (
          <>
            <rect
              x="7"
              y="8"
              width="26"
              height="20"
              rx="6"
              fill="url(#indigoFacet)"
            />
            <path d="M14 28 L19 33 L21 28 Z" fill="#4338CA" />
            <circle cx="15" cy="18" r="2.2" fill="#FFFFFF" />
            <circle cx="20" cy="18" r="2.2" fill="#34D399" />
            <circle cx="25" cy="18" r="2.2" fill="#FFFFFF" />
          </>
        )}

        {type === 'code' && (
          <>
            <rect
              x="6"
              y="8"
              width="28"
              height="24"
              rx="6"
              fill="#0F172A"
            />
            <path
              d="M15 16 L11 20 L15 24"
              fill="none"
              stroke="#34D399"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M25 16 L29 20 L25 24"
              fill="none"
              stroke="#818CF8"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="21.5"
              y1="14.5"
              x2="18.5"
              y2="25.5"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        )}

        {type === 'resume' && (
          <>
            <rect
              x="9"
              y="5"
              width="22"
              height="30"
              rx="4"
              fill="url(#tileTop)"
              stroke="#CBD5E1"
              strokeWidth="1"
            />
            <rect x="13" y="10" width="14" height="3.5" rx="1.75" fill="url(#indigoFacet)" />
            <rect x="13" y="17" width="14" height="2.4" rx="1.2" fill="#94A3B8" />
            <rect x="13" y="22" width="10" height="2.4" rx="1.2" fill="#94A3B8" />
            <circle cx="28" cy="29" r="5" fill="url(#mintFacet)" />
            <path
              d="M26 29 L27.5 30.5 L30.5 27.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </svg>
    </div>
  );
};
