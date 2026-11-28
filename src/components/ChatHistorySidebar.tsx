import React from 'react';
import { BarChart3, PanelLeftClose, Plus, Trash2 } from 'lucide-react';
import type { AppView, LearningSession } from '../types/mentor';

interface ChatHistorySidebarProps {
  sessions: LearningSession[];
  currentSessionId: string | null;
  activeView: AppView;
  isOpen: boolean;
  onCloseMobile: () => void;
  onCollapseDesktop: () => void;
  onNewTopic: () => void;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onOpenProfile: () => void;
}

function formatShortDate(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export const ChatHistorySidebar: React.FC<ChatHistorySidebarProps> = ({
  sessions,
  currentSessionId,
  activeView,
  isOpen,
  onCloseMobile,
  onCollapseDesktop,
  onNewTopic,
  onSelectSession,
  onDeleteSession,
  onOpenProfile,
}) => {
  const completedCount = sessions.filter((s) => s.analysis !== null).length;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white/75 backdrop-blur-xl border-r border-[#E2E8F0] text-[#0F172A]">
      <div className="p-3.5 border-b border-[#E2E8F0] flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            onNewTopic();
            onCloseMobile();
          }}
          className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold shadow-[0_8px_18px_-8px_rgba(79,70,229,0.55)] transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>New Topic</span>
        </button>

        <button
          type="button"
          onClick={onCollapseDesktop}
          className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569] transition-colors shrink-0 cursor-pointer"
          aria-label="Collapse sidebar"
          title="Collapse sidebar"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569] transition-colors shrink-0 cursor-pointer"
          aria-label="Close sidebar"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <span className="text-xs font-mono uppercase tracking-wider text-[#64748B]">
          Prep Sessions
        </span>
        <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
          {sessions.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto workspace-scroll px-2.5 pb-4 space-y-1.5">
        {sessions.length === 0 ? (
          <div className="px-3 py-6 text-center rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] mx-1 mt-1">
            <p className="text-xs font-medium text-[#334155]">No saved sessions yet</p>
            <p className="mt-1 text-[11.5px] text-[#64748B] leading-relaxed">
              Your internship prep chats, readiness scores, and quizzes appear here.
            </p>
          </div>
        ) : (
          sessions.map((session) => {
            const isSelected =
              activeView === 'workspace' && currentSessionId === session.id;
            const reasoningLabel = `${session.reasoningTier} · ${session.readinessScore}% ready`;

            return (
              <div
                key={session.id}
                className={`group relative rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-white border-[#4F46E5]/45 shadow-[0_8px_20px_-12px_rgba(79,70,229,0.28)]'
                    : 'bg-transparent border-transparent hover:bg-white/80 hover:border-[#E2E8F0]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectSession(session.id);
                    onCloseMobile();
                  }}
                  className="w-full text-left px-3 py-2.5 pr-9 rounded-xl cursor-pointer min-w-0"
                >
                  <div className="text-sm font-semibold text-[#0F172A] truncate">
                    {session.topic}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[11.5px] font-mono text-[#64748B] truncate">
                    <span>{formatShortDate(session.updatedAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate text-[#4F46E5] font-medium">
                      {reasoningLabel}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  aria-label={`Delete ${session.topic} session`}
                  title={`Delete ${session.topic}`}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#DC2626] hover:bg-[#FEE2E2]/70 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })
        )}
      </div>

      <div className="p-3 border-t border-[#E2E8F0]">
        <button
          type="button"
          onClick={() => {
            onOpenProfile();
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
            activeView === 'profile'
              ? 'bg-white border-[#4F46E5] text-[#0F172A] shadow-2xs'
              : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#4F46E5]/50 text-[#0F172A]'
          }`}
        >
          <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-[#0F172A] truncate">
              Student Profile
            </div>
            <div className="text-[11.5px] font-mono tabular-nums text-[#64748B] truncate">
              {completedCount} {completedCount === 1 ? 'topic' : 'topics'} calibrated
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Chat history sidebar"
        className={`hidden lg:block shrink-0 transition-[width] duration-200 overflow-hidden ${
          isOpen ? 'w-72' : 'w-0'
        }`}
      >
        <div className="w-72 h-[calc(100vh-4rem)] sticky top-16">{sidebarContent}</div>
      </aside>

      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/30 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile chat history sidebar"
            className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl"
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
