import React from 'react';

interface FormattedProseProps {
  text: string;
}

function renderInlineSegments(line: string, keyPrefix: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-[#0F172A]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="font-mono text-[0.875em] px-1.5 py-0.5 rounded-md bg-[#EEF2FF] text-[#4338CA] border border-[#E0E7FF]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
  });
}

export const FormattedProse: React.FC<FormattedProseProps> = ({ text }) => {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-3 text-[15px] leading-[1.68] text-[#334155] break-words">
      {blocks.map((block, blockIdx) => {
        const lines = block.split('\n').map((l) => l.trim());
        const isBulletList = lines.every((l) => /^[-*•]\s+/.test(l));
        const isNumberedList = lines.every((l) => /^\d+[.)]\s+/.test(l));

        if (isBulletList) {
          return (
            <ul key={`b-${blockIdx}`} className="space-y-1.5 pl-5 list-disc marker:text-[#4F46E5]">
              {lines.map((line, lineIdx) => (
                <li key={`li-${blockIdx}-${lineIdx}`}>
                  {renderInlineSegments(line.replace(/^[-*•]\s+/, ''), `ul-${blockIdx}-${lineIdx}`)}
                </li>
              ))}
            </ul>
          );
        }

        if (isNumberedList) {
          return (
            <ol
              key={`b-${blockIdx}`}
              className="space-y-1.5 pl-5 list-decimal marker:text-[#4F46E5] marker:font-medium"
            >
              {lines.map((line, lineIdx) => (
                <li key={`ol-${blockIdx}-${lineIdx}`}>
                  {renderInlineSegments(line.replace(/^\d+[.)]\s+/, ''), `ol-${blockIdx}-${lineIdx}`)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={`p-${blockIdx}`} className="whitespace-pre-line">
            {lines.map((line, lineIdx) => (
              <React.Fragment key={`ln-${blockIdx}-${lineIdx}`}>
                {lineIdx > 0 && <br />}
                {renderInlineSegments(line, `p-${blockIdx}-${lineIdx}`)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
};
