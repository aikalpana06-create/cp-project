import React from 'react';
import { ArrowDown, ArrowRight, Layers } from 'lucide-react';
import type { VisualConceptCard } from '../types/mentor';

interface VisualConceptCardViewProps {
  card: VisualConceptCard;
}

export const VisualConceptCardView: React.FC<VisualConceptCardViewProps> = ({ card }) => {
  return (
    <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 sm:p-5 shadow-[inset_0_1px_0_#FFFFFF] min-w-0">
      <div className="flex items-center gap-2 mb-3.5">
        <Layers className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
        <h4 className="text-xs font-semibold uppercase tracking-wider text-[#4338CA]">
          {card.title}
        </h4>
      </div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
        {card.nodes.map((node, index) => (
          <React.Fragment key={`${node.label}-${index}`}>
            <div className="flex-1 min-w-[130px] rounded-xl bg-white border border-[#E2E8F0] px-3.5 py-2.5 shadow-[0_6px_16px_-10px_rgba(15,23,42,0.14)]">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wide text-[#64748B]">
                <span className="truncate">{node.label}</span>
                {node.role && (
                  <span className="text-[#10B981] font-semibold shrink-0">{node.role}</span>
                )}
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-[#0F172A] break-words">
                {node.value}
              </div>
            </div>

            {index < card.nodes.length - 1 && (
              <div className="flex items-center justify-center text-[#4F46E5] shrink-0 py-0.5 sm:py-0">
                <ArrowDown className="w-4 h-4 sm:hidden" aria-hidden="true" />
                <ArrowRight className="hidden sm:block w-4 h-4" aria-hidden="true" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {card.caption && (
        <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-[#475569]">
          {card.caption}
        </p>
      )}
    </div>
  );
};
