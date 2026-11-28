import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import type { LessonCodeBlock } from '../types/mentor';

interface CodeExampleBlockProps {
  block: LessonCodeBlock;
}

const KEYWORDS = new Set([
  'def',
  'return',
  'if',
  'elif',
  'else',
  'for',
  'while',
  'in',
  'import',
  'from',
  'as',
  'class',
  'print',
  'True',
  'False',
  'None',
  'let',
  'const',
  'var',
  'function',
  'int',
  'float',
  'double',
  'char',
  'bool',
  'void',
  'std',
  'cout',
  'cin',
  'endl',
  'include',
  'using',
  'namespace',
  'new',
  'auto',
  'struct',
  'public',
  'private',
  'switch',
  'case',
  'break',
  'continue',
  'async',
  'await',
  'try',
  'catch',
  'and',
  'or',
  'not',
]);

function renderHighlightedLine(line: string, lineIdx: number): React.ReactNode {
  const tokenRegex =
    /(#.*$|\/\/.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <span key={`p-${lineIdx}-${lastIndex}`}>{line.slice(lastIndex, match.index)}</span>
      );
    }

    const token = match[0];
    let className = 'text-[#F8FAFC]';

    if (token.startsWith('#') || token.startsWith('//')) {
      className = 'text-[#94A3B8] italic';
    } else if (token.startsWith('"') || token.startsWith("'")) {
      className = 'text-[#34D399]';
    } else if (/^\d/.test(token)) {
      className = 'text-[#FBBF24]';
    } else if (KEYWORDS.has(token)) {
      className = 'text-[#A5B4FC] font-medium';
    }

    nodes.push(
      <span key={`t-${lineIdx}-${match.index}`} className={className}>
        {token}
      </span>
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    nodes.push(<span key={`e-${lineIdx}-${lastIndex}`}>{line.slice(lastIndex)}</span>);
  }

  if (nodes.length === 0) {
    return <span>&nbsp;</span>;
  }

  return nodes;
}

export const CodeExampleBlock: React.FC<CodeExampleBlockProps> = ({ block }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const lines = block.code.split('\n');

  return (
    <div className="rounded-xl overflow-hidden border border-[#1E293B] bg-[#0F172A] shadow-[0_12px_28px_-12px_rgba(15,23,42,0.45)] min-w-0">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#1E293B]/90 border-b border-[#334155]">
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="w-3.5 h-3.5 text-[#10B981] shrink-0" aria-hidden="true" />
          <span className="text-xs font-medium text-[#F1F5F9] truncate">{block.title}</span>
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] shrink-0">
            · {block.language}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-[#F8FAFC] bg-[#334155] hover:bg-[#475569] transition-colors shrink-0 cursor-pointer"
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#10B981]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-[#CBD5E1]" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto workspace-scroll text-[13px] sm:text-[13.5px] leading-[1.6] font-mono text-[#F8FAFC]">
        <code>
          {lines.map((line, idx) => (
            <div key={idx} className="whitespace-pre">
              {renderHighlightedLine(line, idx)}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
};
