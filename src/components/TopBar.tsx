import React from 'react';
import { PanelLeftClose, PanelLeftOpen, Plus } from 'lucide-react';
import type { AppView, AvatarMood } from '../types/mentor';
import { MentorAvatar3D } from './MentorAvatar3D';

interface TopBarProps {
  activeView: AppView;
  isSidebarOpen: boolean;
  avatarMood: AvatarMood;
  readinessScore: number;
  onToggleSidebar: () => void;
  onSelectView: (view: AppView) => void;
  onNewTopic: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  isSidebarOpen,
  avatarMood,
  readinessScore,
  onToggleSidebar,
  onSelectView,
  onNewTopic,
}) => {
  return (
    <header className="sticky top-0 z-30 glass-surface border-x-0 border-t-0 border-b border-[#E2E8F0]/80">
      <div className="w-full px-3 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={isSidebarOpen ? 'Collapse history sidebar' : 'Expand history sidebar'}
            title={isSidebarOpen ? 'Collapse sidebar' : 'Show history sidebar'}
            className="w-9 h-9 rounded-xl border border-[#E2E8F0] bg-white/90 hover:bg-[#EEF2FF] text-[#334155] hover:text-[#4F46E5] inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer shadow-2xs"
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectView('workspace')}
            className="inline-flex items-center gap-2 shrink-0 cursor-pointer group"
          >
            <MentorAvatar3D mood={avatarMood} readinessScore={readinessScore} />
            <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#0F172A] group-hover:text-[#4F46E5] transition-colors whitespace-nowrap">
              CognitoMentor
            </span>
          </button>
        </div>

        <nav
          aria-label="Primary sections"
          className="flex items-center gap-4 sm:gap-7 text-xs sm:text-sm font-medium shrink-0"
        >
          <button
            type="button"
            onClick={() => onSelectView('workspace')}
            className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer ${
              activeView === 'workspace'
                ? 'border-[#4F46E5] text-[#0F172A] font-semibold'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Learn
          </button>
          <button
            type="button"
            onClick={() => onSelectView('profile')}
            className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer ${
              activeView === 'profile'
                ? 'border-[#4F46E5] text-[#0F172A] font-semibold'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <span className="hidden sm:inline">Student Profile</span>
            <span className="sm:hidden">Profile</span>
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewTopic}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-[0_8px_20px_-8px_rgba(79,70,229,0.65)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Topic</span>
          </button>
        </div>
      </div>
    </header>
  );
};
