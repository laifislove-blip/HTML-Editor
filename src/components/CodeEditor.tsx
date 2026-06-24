import React, { useRef, useEffect, useState } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: 'html' | 'css';
  label: string;
  placeholder?: string;
  className?: string;
  highlightedLine?: number | null;
  highlightTrigger?: number; // To trigger focus scrolling when changed
}

export function CodeEditor({
  value,
  onChange,
  language,
  label,
  placeholder = '',
  className = '',
  highlightedLine = null,
  highlightTrigger = 0,
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const [lineCount, setLineCount] = useState(1);

  // Update line count based on text length
  useEffect(() => {
    const lines = value.split('\n').length;
    setLineCount(lines || 1);
  }, [value]);

  // Synchronize scroll of textarea and line numbers pane
  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget;
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textarea.scrollTop;
    }
  };

  // Add tab key support (inserts 2 spaces instead of moving focus)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      
      onChange(newValue);
      
      // Put cursor back in correct place (defer to next tick)
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      }, 0);
    }
  };

  // Handle focusing or selecting a range when a specific character index is passed
  // (e.g. from the Inspector click)
  useEffect(() => {
    if (highlightedLine !== null && textareaRef.current) {
      const textarea = textareaRef.current;
      const lines = value.split('\n');
      
      // Calculate character index for the start of highlightedLine (1-indexed)
      let targetIndex = 0;
      for (let i = 0; i < Math.min(highlightedLine - 1, lines.length); i++) {
        targetIndex += lines[i].length + 1; // +1 for the newline
      }

      // Select that entire line in the textarea
      const targetLineContent = lines[highlightedLine - 1] || '';
      const selectionStart = targetIndex;
      const selectionEnd = targetIndex + targetLineContent.length;

      textarea.focus();
      textarea.setSelectionRange(selectionStart, selectionEnd);

      // Scroll to that line beautifully
      const lineHeight = 24; // line-height is 24px (leading-6 in tailwind)
      const containerHeight = textarea.clientHeight;
      // Scroll target line to the middle of the textarea
      const targetScrollTop = (highlightedLine - 1) * lineHeight - (containerHeight / 2) + (lineHeight / 2);
      
      textarea.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: 'smooth'
      });
    }
  }, [highlightTrigger]);

  return (
    <div className={`flex flex-col bg-[#0F1117] border border-white/5 rounded-xl overflow-hidden shadow-2xl h-full ${className}`}>
      {/* Editor Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#161922] border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2">
          {/* Decorative Window Buttons */}
          <div className="flex gap-1.5 mr-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 block"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 block"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 block"></span>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            {label}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] bg-white/5 text-slate-300 border border-white/10 font-mono px-2 py-0.5 rounded uppercase">
            {language}
          </span>
          <span className="text-[10px] text-gray-500 font-mono">
            {lineCount} lines
          </span>
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex flex-1 overflow-hidden relative font-mono text-[13px] leading-6 min-h-0">
        {/* Line Numbers Panel */}
        <div 
          ref={lineNumbersRef}
          className="w-12 select-none text-right pr-3 pl-1 py-3 bg-[#0B0D11] text-gray-600 border-r border-white/5 overflow-hidden"
        >
          {Array.from({ length: lineCount }).map((_, idx) => {
            const isHighlighted = highlightedLine === idx + 1;
            return (
              <div 
                key={idx} 
                className={`transition-all duration-200 h-6 ${isHighlighted ? 'text-blue-400 font-bold bg-blue-600/10 -mr-3 pr-3 border-r-2 border-blue-500' : ''}`}
                title={`Line ${idx + 1}`}
              >
                {idx + 1}
              </div>
            );
          })}
        </div>

        {/* Code Input (Scrollable Textarea) */}
        <div className="flex-1 relative min-h-0">
          <textarea
            id={`${language}-code-input`}
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            className="w-full h-full p-3 bg-[#0F1117] text-gray-200 placeholder-slate-700 border-none outline-none resize-none overflow-auto select-text relative z-10 font-mono leading-6 antialiased focus:ring-0 focus:outline-none focus:border-none"
            style={{ 
              tabSize: 2, 
              WebkitTextFillColor: 'inherit',
              whiteSpace: 'pre',
              wordBreak: 'keep-all',
              wordWrap: 'normal'
            }}
            wrap="off"
            placeholder={placeholder}
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}
