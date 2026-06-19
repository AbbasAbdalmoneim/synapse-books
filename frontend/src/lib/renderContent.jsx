import React from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';

const SUPPORTED_LANGS = [
  'python', 'javascript', 'js', 'typescript', 'ts', 'jsx', 'tsx',
  'cpp', 'c', 'csharp', 'java', 'go', 'rust', 'ruby', 'php',
  'bash', 'shell', 'sql', 'json', 'yaml', 'xml', 'html', 'css',
  'scss', 'less', 'swift', 'kotlin', 'scala', 'dart', 'r',
];

const detectLanguage = (lang) => {
  if (!lang) return 'text';
  const normalized = lang.toLowerCase().trim();
  if (SUPPORTED_LANGS.includes(normalized)) return normalized;
  if (normalized === 'c++' || normalized === 'cxx') return 'cpp';
  if (normalized === 'c#') return 'csharp';
  if (normalized === 'node' || normalized === 'nodejs') return 'javascript';
  if (normalized === 'py') return 'python';
  return 'text';
};

const CodeBlock = ({ language, code }) => {
  const [copied, setCopied] = React.useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative group my-3 rounded-xl overflow-hidden border border-border/50">
      <div className="flex items-center justify-between px-4 py-1.5 bg-[#2d2d2d] border-b border-white/5">
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
          {language || 'code'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-1 text-xs text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-all cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={oneDark}
        customStyle={{
          margin: 0,
          borderRadius: 0,
          fontSize: '0.85rem',
          lineHeight: '1.5',
        }}
        showLineNumbers
        wrapLines
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
};

const InlineCode = ({ children }) => (
  <code className="px-1.5 py-0.5 bg-bg3/60 text-[#e06c75] rounded-md text-sm font-mono border border-border/40">
    {children}
  </code>
);

const Bold = ({ children }) => <strong className="font-bold text-text">{children}</strong>;
const Italic = ({ children }) => <em className="italic text-text">{children}</em>;

const Image = ({ src, alt }) => (
  <img src={src} alt={alt || 'image'} className="max-w-full rounded-xl border border-border/50" loading="lazy" />
);

const IMAGE_LINE_RE = /^!\[([^\]]*)\]\(([^)]+)\)\s*$/;

const parseInline = (text) => {
  const parts = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    const imgMatch = remaining.match(/^!\[([^\]]*)\]\(([^)]+)\)/);
    if (imgMatch) {
      parts.push(<Image key={key++} src={imgMatch[2]} alt={imgMatch[1]} />);
      remaining = remaining.slice(imgMatch[0].length);
      continue;
    }
    const boldMatch = remaining.match(/^(\*\*(.+?)\*\*)/);
    if (boldMatch) {
      parts.push(<Bold key={key++}>{boldMatch[2]}</Bold>);
      remaining = remaining.slice(boldMatch[1].length);
      continue;
    }
    const italicMatch = remaining.match(/^(\*(.+?)\*)/);
    if (italicMatch) {
      parts.push(<Italic key={key++}>{italicMatch[2]}</Italic>);
      remaining = remaining.slice(italicMatch[1].length);
      continue;
    }
    const codeMatch = remaining.match(/^(`)(.+?)`/);
    if (codeMatch) {
      parts.push(<InlineCode key={key++}>{codeMatch[2]}</InlineCode>);
      remaining = remaining.slice(codeMatch[1].length + codeMatch[2].length);
      continue;
    }
    parts.push(remaining[0]);
    remaining = remaining.slice(1);
  }
  return parts;
};

const renderContent = (text) => {
  if (!text) return null;
  const textBlocks = [];
  const imageBlocks = [];
  const lines = text.split('\n');
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    const codeFence = line.match(/^```(\w*)/);
    if (codeFence) {
      let block = line;
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        block += '\n' + lines[i];
        i++;
      }
      if (i < lines.length) block += '\n' + lines[i];
      const codeMatch = block.match(/^```(\w*)\n?([\s\S]*?)```\n?/);
      if (codeMatch) {
        const lang = detectLanguage(codeMatch[1]);
        const code = codeMatch[2].replace(/\n$/, '');
        textBlocks.push(<CodeBlock key={key++} language={lang} code={code} />);
      }
      continue;
    }

    if (IMAGE_LINE_RE.test(line)) {
      const match = line.match(IMAGE_LINE_RE);
      imageBlocks.push(<Image key={key++} src={match[2]} alt={match[1]} />);
      continue;
    }

    if (line.length > 0) {
      textBlocks.push(
        <p key={key++} className="text-text2 leading-relaxed">
          {parseInline(line)}
        </p>
      );
    }
  }

  return [...textBlocks, ...imageBlocks];
};

export { renderContent, CodeBlock, detectLanguage, SUPPORTED_LANGS };