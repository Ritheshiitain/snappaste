import React, { Suspense } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface SyntaxViewProps {
  code: string;
  language: string;
}

/**
 * Read-only syntax-highlighted code view using react-syntax-highlighter (Prism).
 * Uses the oneDark theme to match our dark-first design.
 * Wrapped in Suspense in case the highlighter is split into a lazy chunk.
 */
const SyntaxViewInner: React.FC<SyntaxViewProps> = ({ code, language }) => {
  // Map our language IDs to Prism-compatible IDs
  const prismLang = language === 'plaintext' ? 'text' : language;

  return (
    <SyntaxHighlighter
      language={prismLang}
      style={oneDark}
      showLineNumbers
      wrapLines={false}
      wrapLongLines={false}
      customStyle={{
        margin: 0,
        borderRadius: 0,
        background: 'rgba(15, 23, 42, 0.85)',
        fontSize: '0.875rem',
        lineHeight: '1.5rem',
        padding: '1.25rem 1rem 1.25rem 0',
        minHeight: '200px',
        fontFamily: '"JetBrains Mono", monospace',
      }}
      lineNumberStyle={{
        minWidth: '3.5rem',
        paddingRight: '1rem',
        color: 'rgba(148, 163, 184, 0.3)',
        userSelect: 'none',
        textAlign: 'right',
        fontFamily: '"JetBrains Mono", monospace',
      }}
      codeTagProps={{
        style: { fontFamily: '"JetBrains Mono", monospace' },
      }}
    >
      {code}
    </SyntaxHighlighter>
  );
};

const SyntaxViewFallback: React.FC = () => (
  <div className="p-6 font-mono text-sm text-brand-muted animate-pulse">
    Loading syntax highlighter…
  </div>
);

const SyntaxView: React.FC<SyntaxViewProps> = (props) => (
  <Suspense fallback={<SyntaxViewFallback />}>
    <SyntaxViewInner {...props} />
  </Suspense>
);

export default SyntaxView;
