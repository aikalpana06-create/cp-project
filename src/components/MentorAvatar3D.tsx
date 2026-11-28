import React from 'react';
import type { AvatarMood } from '../types/mentor';

interface MentorAvatar3DProps {
  mood: AvatarMood;
  readinessScore: number;
}

export const MentorAvatar3D: React.FC<MentorAvatar3DProps> = ({
  mood,
  readinessScore,
}) => {
  const isCelebrating = mood === 'celebrating';
  const isThinking = mood === 'thinking';
  const isInterview = mood === 'interview';

  const glowColor = isCelebrating
    ? '#10B981'
    : isInterview
      ? '#4F46E5'
      : '#2563EB';

  return (
    <div
      className="relative w-11 h-11 flex items-center justify-center shrink-0 select-none"
      title={`CognitoMentor · Readiness ${readinessScore}%`}
      aria-hidden="true"
    >
      {/* Subtle studio ambient occlusion shadow */}
      <div
        className="absolute bottom-0.5 w-7 h-1.5 rounded-full blur-[3px] transition-colors duration-300"
        style={{
          backgroundColor: isCelebrating
            ? 'rgba(16, 185, 129, 0.28)'
            : 'rgba(15, 23, 42, 0.18)',
        }}
      />

      <svg
        viewBox="0 0 64 64"
        className="w-11 h-11 animate-avatar-float drop-shadow-[0_6px_10px_rgba(37,99,235,0.18)]"
      >
        <defs>
          <linearGradient id="matteTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F1F5F9" />
          </linearGradient>
          <linearGradient id="matteLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id="matteRight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="cobaltCore" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
          <radialGradient id="eyeGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="60%" stopColor={isCelebrating ? '#34D399' : '#60A5FA'} />
            <stop offset="100%" stopColor={glowColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Isometric hovering geometric collar / base */}
        <path
          d="M21 47 L32 52.5 L43 47 L32 42.5 Z"
          fill="url(#cobaltCore)"
          opacity="0.92"
        />
        <path
          d="M21 47 L32 52.5 L32 55.5 L21 50 Z"
          fill="#1D4ED8"
          opacity="0.88"
        />
        <path
          d="M43 47 L32 52.5 L32 55.5 L43 50 Z"
          fill="#3730A3"
          opacity="0.92"
        />

        {/* Matte-white isometric 3D head shell */}
        {/* Top ceramic bevel */}
        <path
          d="M32 9 L51 18.5 L32 28 L13 18.5 Z"
          fill="url(#matteTop)"
          stroke="#FFFFFF"
          strokeWidth="0.9"
        />
        {/* Left ceramic face */}
        <path
          d="M13 18.5 L32 28 L32 45.5 L13 36 Z"
          fill="url(#matteLeft)"
          stroke="#E2E8F0"
          strokeWidth="0.7"
        />
        {/* Right ceramic face */}
        <path
          d="M51 18.5 L32 28 L32 45.5 L51 36 Z"
          fill="url(#matteRight)"
          stroke="#CBD5E1"
          strokeWidth="0.7"
        />

        {/* Cobalt-blue side ear node */}
        <ellipse
          cx="12.5"
          cy="27"
          rx="2.3"
          ry="3.6"
          fill="url(#cobaltCore)"
        />
        <ellipse
          cx="51.5"
          cy="27"
          rx="2.3"
          ry="3.6"
          fill="#4F46E5"
        />

        {/* Glowing recessed visor on front-left/center isometric plane */}
        <path
          d="M17.5 22.5 L46.5 22.5 C48.2 22.5 49 23.6 49 25.3 L49 34.5 C49 36.2 48.2 37.3 46.5 37.3 L17.5 37.3 C15.8 37.3 15 36.2 15 34.5 L15 25.3 C15 23.6 15.8 22.5 17.5 22.5 Z"
          fill="#0F172A"
          stroke="#FFFFFF"
          strokeWidth="1.2"
        />

        {/* Subtle inner cobalt screen gradient */}
        <rect
          x="16.8"
          y="24"
          width="30.4"
          height="11.8"
          rx="4.2"
          fill="#172554"
        />
        <rect
          x="16.8"
          y="24"
          width="30.4"
          height="11.8"
          rx="4.2"
          fill="url(#eyeGlow)"
          opacity="0.28"
        />

        {/* Expressive digital eyes reacting to progress / mode */}
        {isCelebrating ? (
          <>
            <path
              d="M22.5 30.8 Q25.5 26.8 28.5 30.8"
              fill="none"
              stroke="#34D399"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M35.5 30.8 Q38.5 26.8 41.5 30.8"
              fill="none"
              stroke="#34D399"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        ) : isThinking ? (
          <>
            <circle cx="24" cy="29.9" r="2.1" fill="#60A5FA" />
            <circle cx="32" cy="29.9" r="2.1" fill="#93C5FD" opacity="0.85" />
            <circle cx="40" cy="29.9" r="2.1" fill="#60A5FA" />
          </>
        ) : isInterview ? (
          <>
            <rect x="21.8" y="28.3" width="6.2" height="3.2" rx="1.5" fill="#818CF8" />
            <rect x="36" y="28.3" width="6.2" height="3.2" rx="1.5" fill="#818CF8" />
            <circle cx="25.8" cy="29.9" r="0.9" fill="#FFFFFF" />
            <circle cx="40" cy="29.9" r="0.9" fill="#FFFFFF" />
          </>
        ) : (
          <>
            <rect x="22.2" y="27.2" width="5.2" height="5.4" rx="2.5" fill="#60A5FA" />
            <rect x="36.6" y="27.2" width="5.2" height="5.4" rx="2.5" fill="#60A5FA" />
            <circle cx="23.9" cy="28.7" r="1" fill="#EFF6FF" />
            <circle cx="38.3" cy="28.7" r="1" fill="#EFF6FF" />
          </>
        )}

        {/* Small top antenna jewel reacting to readiness >= 75 */}
        <line x1="32" y1="9" x2="32" y2="5.5" stroke="#94A3B8" strokeWidth="1.4" />
        <circle
          cx="32"
          cy="4.8"
          r="2.1"
          fill={readinessScore >= 75 || isCelebrating ? '#10B981' : '#4F46E5'}
        />
      </svg>
    </div>
  );
};
