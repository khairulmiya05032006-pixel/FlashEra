import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

const CodeBlock = ({ inline, className, children, ...props }) => {
  const match = /language-(\w+)/.exec(className || '');
  const code = String(children).replace(/\n$/, '');
  
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
  };

  if (inline) {
    return <code className="bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] rounded px-1.5 py-0.5 font-mono text-sm" {...props}>{children}</code>;
  }

  return (
    <Box className="relative my-4 rounded-lg overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface-elevated)]">
      <Box className="flex items-center justify-between px-4 py-1.5 bg-[var(--color-surface-secondary)] border-b border-[var(--color-border)]">
        <Typography variant="caption" className="text-[var(--color-text-secondary)] font-mono">
          {match ? match[1] : 'text'}
        </Typography>
        <Tooltip title="Copy code">
          <IconButton size="small" onClick={handleCopy} sx={{ color: 'var(--color-text-secondary)', '&:hover': { color: 'var(--color-text-primary)' } }}>
            <ContentCopyIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Box>
      <Box className="p-4 overflow-x-auto">
        <pre className="m-0 font-mono text-sm text-[var(--color-text-primary)]">
          <code {...props}>{children}</code>
        </pre>
      </Box>
    </Box>
  );
};

export default function MessageMarkdown({ content }) {
  return (
    <Box className="prose max-w-none prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent prose-a:text-[var(--color-brand)] text-[var(--color-text-primary)]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          code: CodeBlock,
          p: ({ node, ...props }) => <p className="mb-4 last:mb-0" {...props} />
        }}
      >
        {content}
      </ReactMarkdown>
    </Box>
  );
}
