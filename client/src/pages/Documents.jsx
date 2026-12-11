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
  InputAdornment,
  Skeleton,
  Typography,
  Breadcrumbs,
  Link,
  Card,
  CardActionArea,
  CardContent,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import FolderIcon from '@mui/icons-material/Folder';
import CreateNewFolderIcon from '@mui/icons-material/CreateNewFolder';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import AiPromptBox from '../components/ai/AiPromptBox';
import { useAi } from '../hooks/useAi';
import { File, FileText, Image as ImageIcon, FileSpreadsheet } from 'lucide-react';
import api from '../services/api';

function DocumentSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map(i => (
        <Card key={i} sx={{ bgcolor: 'grey.900', border: '1px solid', borderColor: 'divider' }}>
          <CardContent sx={{ p: 2 }}>
            <div className="flex items-center gap-3 mb-4">
              <Skeleton variant="rounded" width={40} height={40} />
              <div className="flex-1">
                <Skeleton variant="text" width="80%" height={24} />
                <Skeleton variant="text" width="50%" height={16} />
              </div>
            </div>
            <Skeleton variant="text" width="30%" height={16} />
          </CardContent>
        </Card>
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
  // AI Document Viewer
  const [activeDoc, setActiveDoc] = useState(null);
  const [docSummary, setDocSummary] = useState('');
  const ai = useAi();

  const handleAiPrompt = async (prompt) => {
    if (!activeDoc) return;
    const lower = prompt.toLowerCase();
    
    try {
      if (lower.includes('summarize') || lower.includes('summary')) {
        // Mocking the document content for now since we don't extract actual text on client
        // In real system, backend parses PDF. We just pass docId.
        const res = await ai.request('documentSummary', { content: `Please summarize document ${activeDoc._id}` });
        if (res && res.summary) {
          setDocSummary(res.summary);
        }
      } else {
        ai.setError("Try asking to 'summarize this document'.");
      }
    } catch (err) {}
  };
  const [deleting, setDeleting] = useState(false);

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
      if (search) url += `&search=${encodeURIComponent(search)}`;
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
      showSnack('Folder created');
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
      case 'PDF': return <FileText className="w-8 h-8 text-red-400" />;
      case 'IMAGE': return <ImageIcon className="w-8 h-8 text-blue-400" />;
      case 'EXCEL': return <FileSpreadsheet className="w-8 h-8 text-green-400" />;
      case 'TEXT': return <FileText className="w-8 h-8 text-gray-400" />;
      default: return <File className="w-8 h-8 text-gray-500" />;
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

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
            Documents
          </Typography>
          <Breadcrumbs 
            separator={<NavigateNextIcon fontSize="small" />} 
            aria-label="breadcrumb"
            sx={{ mt: 0.5, color: 'text.secondary' }}
          >
            <Link 
              underline="hover" 
              color={!currentFolder ? 'text.primary' : 'inherit'} 
              sx={{ cursor: 'pointer', fontWeight: !currentFolder ? 'bold' : 'normal' }}
              onClick={() => setCurrentFolder(null)}
            >
              Root
            </Link>
            {currentFolder && (
              <Typography color="text.primary" fontWeight="bold">
                {currentFolderName}
              </Typography>
            )}
          </Breadcrumbs>
        </div>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<CreateNewFolderIcon />}
          onClick={() => setShowFolderModal(true)}
          sx={{ maxWidth: 'max-content', bgcolor: 'grey.800', color: 'text.primary', '&:hover': { bgcolor: 'grey.700' } }}
        >
          New Folder
        </Button>
      </header>

      {/* Folders row (only show in root) */}
      {!currentFolder && !search && folders.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {folders.map(f => (
            <Card 
              key={f._id} 
              sx={{ bgcolor: 'grey.900', border: '1px solid', borderColor: 'divider', transition: '0.2s', '&:hover': { bgcolor: 'grey.800' } }}
            >
              <CardActionArea 
                onClick={() => setCurrentFolder(f._id)}
                sx={{ height: '100%', display: 'flex', px: 2, py: 1.5, justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <FolderIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                  <Typography variant="body2" sx={{ fontWeight: 'medium', truncate: true, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {f.name}
                  </Typography>
                </div>
                <Tooltip title="Delete Folder">
                  <IconButton 
                    size="small" 
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteDialog({ open: true, type: 'folder', id: f._id });
                    }}
                    sx={{ p: 0.5, ml: 1, color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </CardActionArea>
            </Card>
          ))}
        </div>
      )}

      {/* Drag & Drop Upload Zone */}
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
          isDragging ? 'border-primary-main bg-primary-main/5' : 'border-gray-700 bg-gray-800/50 hover:bg-gray-800 hover:border-gray-600'
        }`}
      >
        <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileSelect} />
        <CloudUploadIcon sx={{ fontSize: 48, mb: 1, color: isDragging ? 'primary.main' : 'text.secondary' }} />
        <Typography variant="subtitle1" fontWeight="bold" color="text.primary" gutterBottom>
          {uploading ? 'Uploading...' : 'Click or Drag files to upload'}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Max size: {formatSize(maxFileSize)}
        </Typography>
      </div>

      <div className="w-full md:w-96">
        <TextField 
          placeholder="Search documents..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          fullWidth
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: 'text.disabled' }} />
              </InputAdornment>
            ),
          }}
        />
      </div>

      {loading ? (
        <DocumentSkeleton />
      ) : documents.length === 0 ? (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-12 text-center">
          <File className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No documents found
          </Typography>
          <Typography variant="body2" color="text.disabled">
            Upload a file to get started.
          </Typography>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {documents.map(doc => (
            <Card key={doc._id} sx={{ bgcolor: 'grey.900', border: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', transition: '0.2s', '&:hover': { borderColor: 'grey.500', boxShadow: 4 }, overflow: 'hidden' }}>
              <CardContent sx={{ p: 2, flex: 1 }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-gray-950 rounded-lg shrink-0">
                    {getFileIcon(doc.fileType)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Typography variant="body2" fontWeight="bold" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={doc.originalName}>
                      {doc.originalName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {formatSize(doc.size)} • {doc.fileType}
                    </Typography>
                  </div>
                </div>
              </CardContent>
              <div className="px-2 pb-2 pt-1 border-t border-gray-800/50 flex justify-between items-center bg-gray-900/30">
                <Typography variant="caption" color="text.secondary" sx={{ pl: 1 }}>
                  {new Date(doc.createdAt).toLocaleDateString()}
                </Typography>
                <div className="flex gap-0.5 opacity-60 hover:opacity-100 transition-opacity">
                  <Tooltip title="AI Summary">
                    <IconButton 
                      size="small" 
                      onClick={() => { setActiveDoc(doc); setDocSummary(''); ai.setError(''); }}
                      sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main', bgcolor: 'rgba(59,130,246,0.1)' } }}
                    >
                      <AutoFixHighIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Download">
                    <IconButton 
                      size="small" 
                      component="a" 
                      href={`/api/documents/${doc._id}/download`} 
                      download
                      sx={{ color: 'text.secondary' }}
                    >
                      <DownloadIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton 
                      size="small" 
                      onClick={() => setDeleteDialog({ open: true, type: 'document', id: doc._id })}
                      sx={{ color: 'text.secondary', '&:hover': { color: 'error.main', bgcolor: 'rgba(239,68,68,0.08)' } }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

            {/* AI Document Viewer Dialog */}
      <Dialog 
        open={!!activeDoc} 
        onClose={() => setActiveDoc(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { bgcolor: 'grey.900', border: '1px solid', borderColor: 'divider', backgroundImage: 'none' } }}
      >
        {activeDoc && (
          <>
            <DialogTitle sx={{ borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 2 }}>
              <div className="p-2 bg-gray-950 rounded-lg">{getFileIcon(activeDoc.fileType)}</div>
              <div>
                <Typography variant="h6" className="text-white">{activeDoc.originalName}</Typography>
                <Typography variant="caption" color="text.secondary">{formatSize(activeDoc.size)} • {activeDoc.fileType}</Typography>
              </div>
            </DialogTitle>
            <DialogContent sx={{ p: 0, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, minHeight: '60vh' }}>
              {/* Fake Document Viewer Left Side */}
              <div className="flex-1 bg-gray-950 p-8 flex flex-col items-center justify-center border-r border-gray-800">
                <FileText className="w-24 h-24 text-gray-800 mb-4" />
                <Typography variant="body1" color="text.secondary">Document Preview Not Available</Typography>
                <Typography variant="caption" color="text.disabled">The file is stored securely on the server.</Typography>
              </div>
              
              {/* AI Assistant Right Side */}
              <div className="w-full md:w-96 flex flex-col bg-gray-900">
                <div className="p-4 border-b border-gray-800 bg-gray-900/50">
                  <Typography variant="subtitle2" className="flex items-center gap-2 text-primary-main uppercase tracking-wider font-bold">
                    <AutoFixHighIcon fontSize="small" /> AI Assistant
                  </Typography>
                </div>
                
                <div className="flex-1 p-4 overflow-y-auto">
                  {docSummary ? (
                    <div className="prose prose-invert prose-sm max-w-none">
                      <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}>Executive Summary:</Typography>
                      <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">{docSummary}</div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center px-4 opacity-50">
                      <AutoFixHighIcon sx={{ fontSize: 48, mb: 2, color: 'text.disabled' }} />
                      <Typography variant="body2" color="text.disabled">
                        Ask Gemini to read this document and generate a comprehensive summary.
                      </Typography>
                    </div>
                  )}
                </div>

                <div className="p-3 border-t border-gray-800 bg-gray-950">
                  <AiPromptBox 
                    onSubmit={handleAiPrompt} 
                    isLoading={ai.isLoading} 
                    error={ai.error} 
                    placeholder="E.g. Summarize this document..." 
                  />
                </div>
              </div>
            </DialogContent>
            <DialogActions sx={{ borderTop: '1px solid', borderColor: 'divider', px: 3, py: 2 }}>
              <Button onClick={() => setActiveDoc(null)} color="inherit">Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* New Folder Dialog */}
      <Dialog 
        open={showFolderModal} 
        onClose={() => setShowFolderModal(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="folder-dialog-title"
      >
        <form onSubmit={handleCreateFolder}>
          <DialogTitle id="folder-dialog-title" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CreateNewFolderIcon sx={{ color: 'primary.main' }} />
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
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setShowFolderModal(false)} color="inherit" disabled={savingFolder}>Cancel</Button>
            <Button type="submit" variant="contained" color="primary" disabled={savingFolder}>
              {savingFolder ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Reusable Delete Confirm Dialog */}
      <Dialog 
        open={deleteDialog.open} 
        onClose={() => setDeleteDialog({ open: false, type: '', id: null })}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Delete {deleteDialog.type}?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            {deleteDialog.type === 'folder' 
              ? 'Are you sure? Documents inside this folder will be moved to the root.'
              : 'This document will be permanently deleted.'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, type: '', id: null })} color="inherit" disabled={deleting}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar 
        open={snack.open} 
        autoHideDuration={3500} 
        onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snack.severity} variant="standard" sx={{ minWidth: 280 }} onClose={() => setSnack(s => ({ ...s, open: false }))}>
          {snack.message}
        </Alert>
      </Snackbar>
    </div>
  );
}

