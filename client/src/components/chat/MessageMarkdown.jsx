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
    return <code className="bg-black/30 rounded px-1.5 py-0.5 font-mono text-sm" {...props}>{children}</code>;
  }

  return (
    <Box className="relative my-4 rounded-lg overflow-hidden border border-gray-700 bg-[#1e1e1e]">
      <Box className="flex items-center justify-between px-4 py-1.5 bg-gray-800 border-b border-gray-700">
        <Typography variant="caption" className="text-gray-400 font-mono">
          {match ? match[1] : 'text'}
        </Typography>
        <Tooltip title="Copy code">
          <IconButton size="small" onClick={handleCopy} sx={{ color: 'gray' }}>
            <ContentCopyIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Box>
      <Box className="p-4 overflow-x-auto">
        <pre className="m-0 font-mono text-sm text-gray-200">
          <code {...props}>{children}</code>
        </pre>
      </Box>
    </Box>
  );
};

export default function MessageMarkdown({ content }) {
  return (
    <Box className="prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent prose-a:text-brand-accent">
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
