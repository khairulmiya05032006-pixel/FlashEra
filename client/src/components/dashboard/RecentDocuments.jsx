import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, FileSpreadsheet, Image as ImageIcon, FileCode, UploadCloud, ArrowRight } from 'lucide-react';

export default function RecentDocuments({ documents = [] }) {
  const navigate = useNavigate();

  const getFileIcon = (type) => {
    switch (type?.toUpperCase()) {
      case 'PDF':
        return <FileText size={17} style={{ color: '#EF4444' }} />;
      case 'IMAGE':
      case 'PNG':
      case 'JPG':
      case 'JPEG':
        return <ImageIcon size={17} style={{ color: '#38BDF8' }} />;
      case 'EXCEL':
      case 'XLSX':
      case 'CSV':
        return <FileSpreadsheet size={17} style={{ color: '#22C55E' }} />;
      case 'CODE':
      case 'JS':
      case 'JSON':
        return <FileCode size={17} style={{ color: '#A855F7' }} />;
      default:
        return <FileText size={17} style={{ color: 'var(--color-brand)' }} />;
    }
  };

  const formatSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      boxShadow: 'var(--shadow-card)',
      borderRadius: 18,
      padding: '24px 26px',
      height: '100%',
      minHeight: 320,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text-primary)', margin: 0 }}>
            Recent Documents
          </h2>
          {documents.length > 0 && (
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '3px 0 0' }}>
              {documents.length} file{documents.length !== 1 ? 's' : ''} stored
            </p>
          )}
        </div>
        <Link 
          to="/documents" 
          style={{
            fontSize: 11,
            color: 'var(--color-text-muted)',
            textDecoration: 'none',
            fontWeight: 500,
            background: 'var(--color-surface-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: 6,
            padding: '4px 9px',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--color-brand)';
            e.currentTarget.style.borderColor = 'var(--color-brand)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--color-text-muted)';
            e.currentTarget.style.borderColor = 'var(--color-border)';
          }}
        >
          Documents →
        </Link>
      </div>

      <div style={{ height: 1, background: 'var(--color-border)', marginBottom: 16 }} />

      {/* Body */}
      {documents.length === 0 ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '24px 0' }}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'var(--color-surface-secondary)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-text-muted)',
          }}>
            <UploadCloud size={22} strokeWidth={1.5} />
          </div>
          <p style={{ fontSize: 13, color: 'var(--color-text-muted)', textAlign: 'center', margin: 0 }}>
            No documents uploaded yet.
          </p>
          <Link
            to="/documents"
            style={{
              padding: '7px 16px',
              borderRadius: 8,
              background: 'var(--color-surface-hover)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-primary)',
              fontWeight: 600,
              fontSize: 12,
              textDecoration: 'none',
              transition: 'background 0.15s ease',
            }}
          >
            + Upload Document
          </Link>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {documents.map((doc) => (
              <div
                key={doc._id}
                onClick={() => navigate('/documents')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: '1px solid transparent',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)';
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }}
              >
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: 'var(--color-surface-secondary)',
                  border: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {getFileIcon(doc.fileType)}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: 'var(--color-text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}>
                    {doc.originalName || doc.title || 'Untitled Document'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 1 }}>
                    {formatSize(doc.size)} · {new Date(doc.createdAt || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </div>
                </div>

                <div style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: 'var(--color-text-muted)',
                  textTransform: 'uppercase',
                  padding: '2px 6px',
                  borderRadius: 4,
                  backgroundColor: 'var(--color-surface-secondary)',
                  border: '1px solid var(--color-border)',
                  flexShrink: 0,
                }}>
                  {doc.fileType || 'FILE'}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 'auto', paddingTop: 14, borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end' }}>
            <Link
              to="/documents"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--color-brand)',
                textDecoration: 'none',
              }}
            >
              View all <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
