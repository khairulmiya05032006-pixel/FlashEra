import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
  Tooltip,
  Skeleton,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DownloadIcon from '@mui/icons-material/Download';
import FolderIcon from '@mui/icons-material/Folder';
import CreateNewFolderIcon from '@mui/icons-material/CreateNewFolder';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CloseIcon from '@mui/icons-material/Close';
import AiPromptBox from '../components/ai/AiPromptBox';
import { useAi } from '../hooks/useAi';
import { File, FileText, Image as ImageIcon, FileSpreadsheet } from 'lucide-react';
import api, { buildApiUrl } from '../services/api';

function DocumentSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div 
          key={i} 
          className="p-4 rounded-xl space-y-3"
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '14px',
          }}
        >
          <div className="flex items-center gap-3">
            <Skeleton variant="rounded" width={38} height={38} sx={{ bgcolor: 'var(--color-surface-hover)', borderRadius: '10px' }} />
            <div className="flex-1 min-w-0">
              <Skeleton variant="text" width="75%" height={22} sx={{ bgcolor: 'var(--color-surface-hover)' }} />
              <Skeleton variant="text" width="45%" height={16} sx={{ bgcolor: 'var(--color-surface-hover)' }} />
            </div>
          </div>
          <Skeleton variant="text" width="30%" height={16} sx={{ bgcolor: 'var(--color-surface-hover)' }} />
        </div>
      ))}
    </div>
  );
}

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [folders, setFolders] = useState([]);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [maxFileSize, setMaxFileSize] = useState(26214400);

  // Upload states
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Folder modal
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [savingFolder, setSavingFolder] = useState(false);

  // Delete Confirm Dialog (Reusable)
  const [deleteDialog, setDeleteDialog] = useState({ open: false, type: '', id: null });
  const [deleting, setDeleting] = useState(false);

  // AI Document Viewer
  const [activeDoc, setActiveDoc] = useState(null);
  const [docSummary, setDocSummary] = useState('');
  const ai = useAi();

  const handleAiPrompt = async (prompt) => {
    if (!activeDoc) return;
    const lower = prompt.toLowerCase();
    
    try {
      if (lower.includes('summarize') || lower.includes('summary')) {
        const res = await ai.request('documentSummary', { content: `Please summarize document ${activeDoc._id}` });
        if (res && res.summary) {
          setDocSummary(res.summary);
        }
      } else {
        ai.setError("Try asking to 'summarize this document'.");
      }
    } catch (err) {}
  };

  // Snackbar
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const showSnack = (message, severity = 'success') => setSnack({ open: true, message, severity });

  const fetchConfig = async () => {
    try {
      const res = await api.get('/config');
      if (res.data.success) setMaxFileSize(res.data.data.maxFileSize);
    } catch (e) {}
  };

  const fetchFolders = async () => {
    try {
      const res = await api.get('/folders');
      if (res.data.success) setFolders(res.data.data);
    } catch (e) {}
  };

  const fetchDocuments = useCallback(async () => {
    try {
      let url = `/documents?page=1&limit=50`;
      if (search && search.trim()) url += `&search=${encodeURIComponent(search.trim())}`;
      if (currentFolder) url += `&folderId=${currentFolder}`;
      else url += `&folderId=null`;

      const res = await api.get(url);
      if (res.data.success) setDocuments(res.data.data.documents);
    } catch {
      showSnack('Failed to fetch documents', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, currentFolder]);

  useEffect(() => {
    fetchConfig();
    fetchFolders();
  }, []);

  useEffect(() => {
    const delay = setTimeout(() => fetchDocuments(), 300);
    return () => clearTimeout(delay);
  }, [fetchDocuments]);

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    setSavingFolder(true);
    try {
      await api.post('/folders', { name: folderName.trim() });
      setFolderName('');
      setShowFolderModal(false);
      fetchFolders();
      showSnack('Folder created successfully');
    } catch {
      showSnack('Failed to create folder', 'error');
    } finally {
      setSavingFolder(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      if (deleteDialog.type === 'folder') {
        await api.delete(`/folders/${deleteDialog.id}`);
        if (currentFolder === deleteDialog.id) setCurrentFolder(null);
        fetchFolders();
        fetchDocuments();
        showSnack('Folder deleted');
      } else if (deleteDialog.type === 'document') {
        await api.delete(`/documents/${deleteDialog.id}`);
        fetchDocuments();
        showSnack('Document deleted');
      }
      setDeleteDialog({ open: false, type: '', id: null });
    } catch {
      showSnack(`Failed to delete ${deleteDialog.type}`, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => { setIsDragging(false); };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleUpload(e.target.files[0]);
    }
  };

  const handleUpload = async (file) => {
    if (file.size > maxFileSize) {
      showSnack(`File exceeds ${formatSize(maxFileSize)} limit.`, 'error');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name);
    if (currentFolder) formData.append('folderId', currentFolder);

    setUploading(true);
    try {
      await api.post('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchDocuments();
      showSnack('File uploaded successfully');
    } catch (error) {
      showSnack('Upload failed: ' + (error.response?.data?.message || 'Unknown error'), 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const getFileIcon = (type) => {
    switch (type) {
      case 'PDF': return <FileText className="w-6 h-6 text-red-500" />;
      case 'IMAGE': return <ImageIcon className="w-6 h-6 text-blue-500" />;
      case 'EXCEL': return <FileSpreadsheet className="w-6 h-6 text-emerald-500" />;
      case 'TEXT': return <FileText className="w-6 h-6 text-[var(--color-brand)]" />;
      default: return <File className="w-6 h-6 text-[var(--color-brand)]" />;
    }
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const currentFolderName = currentFolder ? folders.find(f => f._id === currentFolder)?.name : '';

  // Theme-aware TextField sx helper
  const inputSx = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: 'var(--color-surface-secondary)',
      color: 'var(--color-text-primary)',
      borderRadius: '10px',
      fontSize: '14px',
      '& fieldset': {
        borderColor: 'var(--color-border)',
      },
      '&:hover fieldset': {
        borderColor: 'var(--color-border-strong)',
      },
      '&.Mui-focused fieldset': {
        borderColor: 'var(--color-brand)',
        borderWidth: '1.5px',
      },
    },
    '& .MuiInputLabel-root': {
      color: 'var(--color-text-secondary)',
      '&.Mui-focused': {
        color: 'var(--color-brand)',
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header & Breadcrumbs ────────────────────────────────────── */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Documents
          </h1>
          <nav className="flex items-center gap-1.5 mt-1 text-sm select-none" aria-label="Breadcrumb">
            <span
              onClick={() => setCurrentFolder(null)}
              className={`cursor-pointer transition-colors ${
                !currentFolder 
                  ? 'font-semibold text-[var(--color-text-primary)]' 
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              Root
            </span>
            {currentFolder && (
              <>
                <NavigateNextIcon sx={{ fontSize: 16, color: 'var(--color-text-muted)' }} />
                <span className="font-semibold text-[var(--color-text-primary)]">
                  {currentFolderName}
                </span>
              </>
            )}
          </nav>
        </div>

        <Button 
          variant="contained" 
          startIcon={<CreateNewFolderIcon />}
          onClick={() => setShowFolderModal(true)}
          sx={{ 
            maxWidth: 'max-content', 
            bgcolor: 'var(--color-surface)', 
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
            borderRadius: '10px',
            textTransform: 'none',
            fontWeight: 600,
            fontSize: '13.5px',
            px: 2.5,
            py: 0.9,
            boxShadow: 'var(--shadow-sm)',
            '&:hover': { 
              bgcolor: 'var(--color-surface-hover)',
              borderColor: 'var(--color-border-strong)',
              boxShadow: 'var(--shadow-card)',
            } 
          }}
        >
          New Folder
        </Button>
      </header>

      {/* ── Folders Row (Root view only) ─────────────────────────────────── */}
      {!currentFolder && !search && folders.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {folders.map((f) => (
            <div 
              key={f._id}
              onClick={() => setCurrentFolder(f._id)}
              className="p-3.5 flex items-center justify-between gap-2.5 rounded-xl cursor-pointer transition-all duration-150 group"
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-sm)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border-strong)';
                e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border)';
                e.currentTarget.style.backgroundColor = 'var(--color-surface)';
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <FolderIcon sx={{ color: 'var(--color-brand)', fontSize: 22 }} />
                <span className="text-[13.5px] font-semibold text-[var(--color-text-primary)] truncate">
                  {f.name}
                </span>
              </div>
              <Tooltip title="Delete Folder">
                <IconButton 
                  size="small" 
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteDialog({ open: true, type: 'folder', id: f._id });
                  }}
                  sx={{ 
                    p: 0.5, 
                    color: 'var(--color-text-muted)', 
                    '&:hover': { color: '#EF4444', bgcolor: 'rgba(239, 68, 68, 0.1)' } 
                  }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </div>
          ))}
        </div>
      )}

      {/* ── Drag & Drop Upload Zone ─────────────────────────────────────── */}
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed rounded-2xl p-7 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 select-none"
        style={{
          borderColor: isDragging ? 'var(--color-brand)' : 'var(--color-border)',
          background: isDragging ? 'var(--color-brand-soft)' : 'var(--color-surface)',
          boxShadow: 'var(--shadow-sm)',
        }}
        onMouseEnter={(e) => {
          if (!isDragging) {
            e.currentTarget.style.borderColor = 'var(--color-border-strong)';
            e.currentTarget.style.background = 'var(--color-surface-hover)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isDragging) {
            e.currentTarget.style.borderColor = 'var(--color-border)';
            e.currentTarget.style.background = 'var(--color-surface)';
          }
        }}
      >
        <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileSelect} />
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center mb-2.5 transition-transform"
          style={{
            background: 'var(--color-brand-soft)',
            color: 'var(--color-brand)',
          }}
        >
          <CloudUploadIcon sx={{ fontSize: 28 }} />
        </div>
        <span className="text-base font-bold text-[var(--color-text-primary)]">
          {uploading ? 'Uploading document...' : 'Click or drag files here to upload'}
        </span>
        <span className="text-xs text-[var(--color-text-secondary)] mt-1">
          Max file size: {formatSize(maxFileSize)} (PDF, Images, Excel, Text)
        </span>
      </div>

      {/* ── Search Bar ──────────────────────────────────────────────────── */}
      <div className="w-full md:w-80">
        <div 
          className="flex items-center gap-2.5 px-3.5 py-2"
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <SearchIcon sx={{ color: 'var(--color-text-muted)', fontSize: 19 }} />
          <input 
            type="text"
            placeholder="Search documents..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)]"
          />
          {search && (
            <button 
              onClick={() => setSearch('')}
              className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] p-0.5 rounded transition-colors border-none bg-transparent cursor-pointer"
            >
              <CloseIcon sx={{ fontSize: 16 }} />
            </button>
          )}
        </div>
      </div>

      {/* ── Documents Grid or Empty State ───────────────────────────────── */}
      {loading ? (
        <DocumentSkeleton />
      ) : documents.length === 0 ? (
        <div 
          className="p-12 text-center rounded-2xl flex flex-col items-center justify-center"
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div 
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
            style={{
              background: 'var(--color-surface-secondary)',
              color: 'var(--color-text-muted)',
              border: '1px solid var(--color-border)',
            }}
          >
            <File className="w-7 h-7" />
          </div>
          <h3 className="text-base font-semibold text-[var(--color-text-primary)]">
            No documents found
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1 max-w-sm">
            {search 
              ? 'No documents matched your search query.' 
              : 'Upload a document or create a folder to keep your files organized.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {documents.map((doc) => (
            <div 
              key={doc._id}
              className="flex flex-col rounded-xl overflow-hidden transition-all duration-200"
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-card)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border-strong)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border)';
              }}
            >
              <div className="p-4 flex-1">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background: 'var(--color-surface-secondary)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    {getFileIcon(doc.fileType)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 
                      className="text-[14px] font-semibold text-[var(--color-text-primary)] truncate"
                      title={doc.originalName || doc.title}
                    >
                      {doc.originalName || doc.title}
                    </h3>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-0.5 truncate">
                      {formatSize(doc.size)} • {doc.fileType}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Action Footer Strip */}
              <div 
                className="px-3 py-2 border-t flex justify-between items-center"
                style={{
                  background: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <span className="text-[11.5px] text-[var(--color-text-muted)] font-medium">
                  {new Date(doc.createdAt).toLocaleDateString()}
                </span>
                <div className="flex items-center gap-1">
                  <Tooltip title="AI Summary">
                    <IconButton 
                      size="small" 
                      onClick={() => { setActiveDoc(doc); setDocSummary(''); ai.setError(''); }}
                      sx={{ 
                        color: 'var(--color-text-muted)', 
                        p: 0.75,
                        '&:hover': { color: 'var(--color-brand)', bgcolor: 'var(--color-brand-soft)' } 
                      }}
                    >
                      <AutoFixHighIcon fontSize="small" sx={{ fontSize: 17 }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Download">
                    <IconButton 
                      size="small" 
                      component="a" 
                      href={buildApiUrl(`/documents/${doc._id}/download`)} 
                      download
                      sx={{ 
                        color: 'var(--color-text-muted)', 
                        p: 0.75,
                        '&:hover': { color: 'var(--color-text-primary)', bgcolor: 'var(--color-surface-hover)' } 
                      }}
                    >
                      <DownloadIcon fontSize="small" sx={{ fontSize: 17 }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton 
                      size="small" 
                      onClick={() => setDeleteDialog({ open: true, type: 'document', id: doc._id })}
                      sx={{ 
                        color: 'var(--color-text-muted)', 
                        p: 0.75,
                        '&:hover': { color: '#EF4444', bgcolor: 'rgba(239, 68, 68, 0.1)' } 
                      }}
                    >
                      <DeleteOutlineIcon fontSize="small" sx={{ fontSize: 17 }} />
                    </IconButton>
                  </Tooltip>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── AI Document Viewer Dialog ────────────────────────────────────── */}
      <Dialog 
        open={!!activeDoc} 
        onClose={() => setActiveDoc(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ 
          sx: { 
            background: 'var(--color-surface)', 
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)', 
            borderRadius: '16px',
            backgroundImage: 'none',
            boxShadow: 'var(--shadow-xl)',
          } 
        }}
      >
        {activeDoc && (
          <>
            <DialogTitle 
              sx={{ 
                borderBottom: '1px solid var(--color-border)', 
                display: 'flex', 
                alignItems: 'center', 
                gap: 2,
                py: 2,
                px: 3,
              }}
            >
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  background: 'var(--color-surface-secondary)',
                  border: '1px solid var(--color-border)',
                }}
              >
                {getFileIcon(activeDoc.fileType)}
              </div>
              <div className="min-w-0 flex-1">
                <Typography variant="h6" sx={{ fontWeight: 700, fontSize: 16, color: 'var(--color-text-primary)', lineHeight: 1.2 }}>
                  {activeDoc.originalName}
                </Typography>
                <Typography variant="caption" sx={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>
                  {formatSize(activeDoc.size)} • {activeDoc.fileType}
                </Typography>
              </div>
              <IconButton onClick={() => setActiveDoc(null)} size="small" sx={{ color: 'var(--color-text-muted)' }}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 0, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, minHeight: '55vh' }}>
              {/* Left: Document Info */}
              <div 
                className="flex-1 p-8 flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r"
                style={{
                  background: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
                  style={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  <FileText className="w-8 h-8 text-[var(--color-brand)]" />
                </div>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                  Document Stored Securely
                </Typography>
                <Typography variant="caption" sx={{ color: 'var(--color-text-secondary)', mt: 0.5, maxWidth: 280 }}>
                  This file is stored encrypted on the server. Use the AI Assistant on the right to summarize or extract insights.
                </Typography>
              </div>
              
              {/* Right: AI Assistant */}
              <div className="w-full md:w-96 flex flex-col" style={{ background: 'var(--color-surface)' }}>
                <div 
                  className="p-3.5 border-b flex items-center justify-between"
                  style={{
                    background: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'var(--color-brand)', fontWeight: 700, fontSize: 12, letterSpacing: '0.05em' }}>
                    <AutoFixHighIcon fontSize="small" /> AI ASSISTANT
                  </Typography>
                </div>
                
                <div className="flex-1 p-4 overflow-y-auto">
                  {docSummary ? (
                    <div>
                      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700, color: 'var(--color-text-primary)', fontSize: 13 }}>
                        Executive Summary:
                      </Typography>
                      <div className="text-[13px] leading-relaxed whitespace-pre-wrap text-[var(--color-text-secondary)]">
                        {docSummary}
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
                      <AutoFixHighIcon sx={{ fontSize: 36, mb: 1.5, color: 'var(--color-text-muted)' }} />
                      <Typography variant="body2" sx={{ color: 'var(--color-text-muted)', fontSize: 13 }}>
                        Ask FlashEra AI to read this document and generate a comprehensive summary.
                      </Typography>
                    </div>
                  )}
                </div>

                <div 
                  className="p-3 border-t"
                  style={{
                    background: 'var(--color-surface-secondary)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <AiPromptBox 
                    onSubmit={handleAiPrompt} 
                    isLoading={ai.isLoading} 
                    error={ai.error} 
                    placeholder="E.g. Summarize this document..." 
                  />
                </div>
              </div>
            </DialogContent>
            
            <DialogActions sx={{ borderTop: '1px solid var(--color-border)', px: 3, py: 1.5 }}>
              <Button 
                onClick={() => setActiveDoc(null)} 
                sx={{ 
                  color: 'var(--color-text-secondary)', 
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: 13,
                  '&:hover': { bgcolor: 'var(--color-surface-hover)', color: 'var(--color-text-primary)' } 
                }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* ── New Folder Dialog ────────────────────────────────────────────── */}
      <Dialog 
        open={showFolderModal} 
        onClose={() => setShowFolderModal(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="folder-dialog-title"
        PaperProps={{
          sx: {
            background: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
            borderRadius: '16px',
            boxShadow: 'var(--shadow-xl)',
            backgroundImage: 'none',
            p: 1,
          }
        }}
      >
        <form onSubmit={handleCreateFolder}>
          <DialogTitle 
            id="folder-dialog-title" 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1.5,
              fontWeight: 700,
              fontSize: 17,
              color: 'var(--color-text-primary)',
            }}
          >
            <CreateNewFolderIcon sx={{ color: 'var(--color-brand)' }} />
            New Folder
          </DialogTitle>
          <DialogContent sx={{ pt: '16px !important' }}>
            <TextField 
              label="Folder Name" 
              required 
              autoFocus 
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              fullWidth
              sx={inputSx}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
            <Button 
              onClick={() => setShowFolderModal(false)} 
              disabled={savingFolder}
              sx={{ 
                color: 'var(--color-text-secondary)',
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '8px',
                '&:hover': { bgcolor: 'var(--color-surface-hover)', color: 'var(--color-text-primary)' } 
              }} 
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              disabled={savingFolder || !folderName.trim()}
              sx={{
                bgcolor: 'var(--color-brand)',
                color: '#FFFFFF',
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '8px',
                px: 2.5,
                boxShadow: 'none',
                '&:hover': { bgcolor: 'var(--color-brand-hover)' },
                '&.Mui-disabled': { bgcolor: 'var(--color-surface-hover)', color: 'var(--color-text-muted)' }
              }}
            >
              {savingFolder ? 'Creating...' : 'Create Folder'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ── Reusable Delete Confirm Dialog ───────────────────────────────── */}
      <Dialog 
        open={deleteDialog.open} 
        onClose={() => setDeleteDialog({ open: false, type: '', id: null })}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            background: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
            borderRadius: '16px',
            boxShadow: 'var(--shadow-xl)',
            backgroundImage: 'none',
            p: 1,
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: 17, color: 'var(--color-text-primary)' }}>
          Delete {deleteDialog.type}?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: 'var(--color-text-secondary)', fontSize: 14 }}>
            {deleteDialog.type === 'folder' 
              ? 'Are you sure? Documents inside this folder will be moved to the root.'
              : 'This document will be permanently deleted from the workspace.'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button 
            onClick={() => setDeleteDialog({ open: false, type: '', id: null })} 
            disabled={deleting}
            sx={{ 
              color: 'var(--color-text-secondary)',
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '8px',
              '&:hover': { bgcolor: 'var(--color-surface-hover)', color: 'var(--color-text-primary)' } 
            }} 
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            variant="contained" 
            disabled={deleting}
            sx={{
              bgcolor: '#EF4444',
              color: '#FFFFFF',
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '8px',
              px: 2.2,
              '&:hover': { bgcolor: '#DC2626' }
            }}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Snackbar ─────────────────────────────────────────────────────── */}
      <Snackbar 
        open={snack.open} 
        autoHideDuration={3500} 
        onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          severity={snack.severity} 
          variant="filled" 
          sx={{ minWidth: 280, borderRadius: '10px', boxShadow: 'var(--shadow-lg)' }} 
          onClose={() => setSnack(s => ({ ...s, open: false }))}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
