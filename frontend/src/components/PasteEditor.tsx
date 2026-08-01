import React, { useRef, useCallback, useState } from 'react';
import { cn } from '@/lib/utils';

export type WindowThemeColor = 'red' | 'yellow' | 'green';

interface PasteEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  themeColor?: WindowThemeColor;
  onThemeColorChange?: (color: WindowThemeColor) => void;
}

/**
 * Styled code editor textarea with a CSS-generated line number gutter.
 * Lightweight alternative to CodeMirror — preserves Lighthouse score.
 */
const PasteEditor: React.FC<PasteEditorProps> = ({
  value,
  onChange,
  placeholder = '# Paste your code or text here...',
  minHeight = 380,
  themeColor = 'green',
  onThemeColorChange,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  const lineCount = value ? value.split('\n').length : 1;

  // Determine focus border style based on active window dot theme
  const getFocusBorder = () => {
    if (!isFocused) return 'border-slate-700/60 hover:border-slate-600/80 shadow-md';
    switch (themeColor) {
      case 'red':
        return 'border-red-500/80 shadow-[0_0_22px_rgba(239,68,68,0.25)]';
      case 'yellow':
        return 'border-amber-400/80 shadow-[0_0_22px_rgba(251,191,36,0.25)]';
      case 'green':
      default:
        return 'border-emerald-500/80 shadow-[0_0_22px_rgba(34,197,94,0.25)]';
    }
  };

  // Sync gutter scroll with textarea scroll
  const handleScroll = useCallback(() => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }, []);

  // Handle key events for editor assistance: Tab, Enter, Backspace, Brackets, Quotes
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      const ta = textareaRef.current;
      if (!ta) return;
      const { selectionStart, selectionEnd } = ta;
      const val = ta.value;

      // 1. Tab key -> Insert 2 spaces
      if (e.key === 'Tab') {
        e.preventDefault();
        const newVal = val.substring(0, selectionStart) + '  ' + val.substring(selectionEnd);
        onChange(newVal);
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = selectionStart + 2;
        });
        return;
      }

      // 2. Backspace key -> Delete pair if cursor is inside matched pair
      if (e.key === 'Backspace' && selectionStart === selectionEnd && selectionStart > 0) {
        const charBefore = val.charAt(selectionStart - 1);
        const charAfter = val.charAt(selectionStart);
        const pairs: Record<string, string> = {
          '(': ')',
          '[': ']',
          '{': '}',
          '"': '"',
          "'": "'",
          '`': '`',
        };
        if (pairs[charBefore] === charAfter) {
          e.preventDefault();
          const newVal = val.substring(0, selectionStart - 1) + val.substring(selectionStart + 1);
          onChange(newVal);
          requestAnimationFrame(() => {
            ta.selectionStart = ta.selectionEnd = selectionStart - 1;
          });
          return;
        }
      }

      // 3. Enter key -> Smart Auto-Indentation
      if (e.key === 'Enter') {
        // Find current line prefix (indentation)
        const lastNewLine = val.lastIndexOf('\n', selectionStart - 1);
        const currentLine = val.substring(lastNewLine + 1, selectionStart);
        const indentMatch = currentLine.match(/^\s*/);
        const indent = indentMatch ? indentMatch[0] : '';

        // Check if cursor is directly between matching pairs
        const charBefore = val.charAt(selectionStart - 1);
        const charAfter = val.charAt(selectionStart);
        
        if (
          (charBefore === '{' && charAfter === '}') ||
          (charBefore === '[' && charAfter === ']') ||
          (charBefore === '(' && charAfter === ')')
        ) {
          e.preventDefault();
          const innerIndent = indent + '  ';
          const newVal =
            val.substring(0, selectionStart) +
            '\n' +
            innerIndent +
            '\n' +
            indent +
            val.substring(selectionEnd);
          onChange(newVal);
          requestAnimationFrame(() => {
            ta.selectionStart = ta.selectionEnd = selectionStart + 1 + innerIndent.length;
          });
          return;
        }

        // Check if current line ends with opening bracket
        const trimmedLine = currentLine.trim();
        const endsWithOpening = /[{([]$/.test(trimmedLine);
        if (endsWithOpening) {
          e.preventDefault();
          const newIndent = indent + '  ';
          const newVal =
            val.substring(0, selectionStart) + '\n' + newIndent + val.substring(selectionEnd);
          onChange(newVal);
          requestAnimationFrame(() => {
            ta.selectionStart = ta.selectionEnd = selectionStart + 1 + newIndent.length;
          });
          return;
        }

        // Default: copy same indentation to the next line
        if (indent.length > 0) {
          e.preventDefault();
          const newVal =
            val.substring(0, selectionStart) + '\n' + indent + val.substring(selectionEnd);
          onChange(newVal);
          requestAnimationFrame(() => {
            ta.selectionStart = ta.selectionEnd = selectionStart + 1 + indent.length;
          });
          return;
        }
      }

      // 4. Auto-closing pairs and overtyping
      const closingPairs: Record<string, string> = {
        '(': ')',
        '[': ']',
        '{': '}',
        '"': '"',
        "'": "'",
        '`': '`',
      };

      if (closingPairs[e.key] !== undefined) {
        const nextChar = val.charAt(selectionStart);
        // Step over duplicate closing characters
        if (e.key === nextChar && ['}', ')', ']', '"', "'", '`'].includes(e.key)) {
          e.preventDefault();
          requestAnimationFrame(() => {
            ta.selectionStart = ta.selectionEnd = selectionStart + 1;
          });
          return;
        }

        e.preventDefault();
        const closingChar = closingPairs[e.key];
        const newVal =
          val.substring(0, selectionStart) +
          e.key +
          closingChar +
          val.substring(selectionEnd);
        onChange(newVal);
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = selectionStart + 1;
        });
        return;
      }

      // Overtyping closing bracket/parenthesis/quote
      if (['}', ')', ']'].includes(e.key)) {
        const nextChar = val.charAt(selectionStart);
        if (e.key === nextChar) {
          e.preventDefault();
          requestAnimationFrame(() => {
            ta.selectionStart = ta.selectionEnd = selectionStart + 1;
          });
        }
      }
    },
    [value, onChange]
  );

  return (
    <div
      className={cn(
        'relative rounded-xl border transition-all duration-300 overflow-hidden backdrop-blur-md bg-white/10 dark:bg-white/10 border-white/25 shadow-inner',
        getFocusBorder()
      )}
    >
      {/* Top bar */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/20 bg-white/10 backdrop-blur-sm">
        <div className="flex items-center gap-2 z-10">
          <button
            type="button"
            onClick={() => onThemeColorChange?.('red')}
            title="Red Theme"
            aria-label="Set red theme"
            className={cn(
              "w-3 h-3 rounded-full bg-red-500 transition-all duration-200 hover:scale-125 cursor-pointer outline-none",
              themeColor === 'red' ? "ring-2 ring-red-400/80 ring-offset-2 ring-offset-slate-900 scale-110 shadow-[0_0_8px_rgba(239,68,68,0.8)]" : "opacity-75 hover:opacity-100"
            )}
          />
          <button
            type="button"
            onClick={() => onThemeColorChange?.('yellow')}
            title="Yellow Theme"
            aria-label="Set yellow theme"
            className={cn(
              "w-3 h-3 rounded-full bg-amber-400 transition-all duration-200 hover:scale-125 cursor-pointer outline-none",
              themeColor === 'yellow' ? "ring-2 ring-amber-300/80 ring-offset-2 ring-offset-slate-900 scale-110 shadow-[0_0_8px_rgba(251,191,36,0.8)]" : "opacity-75 hover:opacity-100"
            )}
          />
          <button
            type="button"
            onClick={() => onThemeColorChange?.('green')}
            title="Green Theme (Default)"
            aria-label="Set green theme"
            className={cn(
              "w-3 h-3 rounded-full bg-emerald-500 transition-all duration-200 hover:scale-125 cursor-pointer outline-none",
              themeColor === 'green' ? "ring-2 ring-emerald-400/80 ring-offset-2 ring-offset-slate-900 scale-110 shadow-[0_0_8px_rgba(34,197,94,0.8)]" : "opacity-75 hover:opacity-100"
            )}
          />
        </div>
        <span className="text-xs text-slate-800 font-semibold font-mono ml-2">
          {lineCount} {lineCount === 1 ? 'line' : 'lines'}
        </span>
        <span className="ml-auto text-xs text-slate-800 font-semibold font-mono">
          {value.length} chars
        </span>
      </div>

      {/* Editor body */}
      <div className="flex" style={{ minHeight }}>
        {/* Line number gutter */}
        <div
          ref={gutterRef}
          className="select-none shrink-0 overflow-hidden text-right font-mono text-xs leading-6 text-slate-800 font-bold pt-4 pb-4 pr-3 pl-2 border-r border-white/20"
          style={{ minWidth: '3.5rem', maxHeight: `${minHeight}px`, overflowY: 'hidden' }}
          aria-hidden="true"
        >
          {Array.from({ length: Math.max(lineCount, 1) }, (_, i) => (
            <div key={i} style={{ lineHeight: '1.5rem' }}>
              {i + 1}
            </div>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          id="paste-content"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          className={cn(
            'flex-1 code-editor pl-4 pt-4 pr-4 pb-4',
            'bg-transparent text-slate-950 font-semibold placeholder:text-slate-700/70',
            'resize-none outline-none overflow-auto font-mono text-sm caret-slate-950'
          )}
          style={{
            minHeight,
            maxHeight: Math.max(minHeight, 600),
            lineHeight: '1.5rem',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '0.875rem',
            color: '#020617',
          }}
          aria-label="Paste content"
        />
      </div>
    </div>
  );
};

export default PasteEditor;
