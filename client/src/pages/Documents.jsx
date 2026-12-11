import React, { useEffect, useState, useRef, useCallback } from 'react';
import { UploadCloud, File, FileText, Image as ImageIcon, FileSpreadsheet, Download, Trash2, Search, Folder, Plus, ChevronRight, X } from 'lucide-react';
import api from '../services/api';

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [folders, setFolders] = useState([]);
  const [currentFolder, setCurrentFolder] = useState(null); // null = root
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [maxFileSize, setMaxFileSize] = useState(26214400); // 25MB fallback

  // Upload states
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Folder modal
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [folderName, setFolderName] = useState('');

  const fetchConfig = async () => {
    try {
      const res = await api.get('/config');
      if (res.data.success) {
        setMaxFileSize(res.data.data.maxFileSize);
      }
    } catch (e) {}
  };

  const fetchFolders = async () => {
    try {
      const res = await api.get('/folders');
      if (res.data.success) {
        setFolders(res.data.data);
      }
    } catch (e) {}
  };

  const fetchDocuments = useCallback(async () => {
    try {
      let url = `/documents?page=1&limit=50`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (currentFolder) url += `&folderId=${currentFolder}`;
      else url += `&folderId=null`;

      const res = await api.get(url);
      if (res.data.success) {
        setDocuments(res.data.data.documents);
      }
    } catch (error) {
      console.error('Failed to fetch documents', error);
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
    try {
      await api.post('/folders', { name: folderName });
      setFolderName('');
      setShowFolderModal(false);
      fetchFolders();
    } catch (e) {}
  };

  const handleDeleteFolder = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete folder? Documents will be preserved in root.')) return;
    try {
      await api.delete(`/folders/${id}`);
      if (currentFolder === id) setCurrentFolder(null);
      fetchFolders();
      fetchDocuments();
    } catch (e) {}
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
      alert(`File exceeds ${formatSize(maxFileSize)} limit.`);
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name);
    if (currentFolder) {
      formData.append('folderId', currentFolder);
    }

    setUploading(true);
    try {
      await api.post('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchDocuments();
    } catch (error) {
      console.error('Upload failed', error);
      alert('Upload failed: ' + (error.response?.data?.message || 'Unknown error'));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document permanently?')) return;
    try {
      await api.delete(`/documents/${id}`);
      fetchDocuments();
    } catch (error) {
      console.error('Delete failed', error);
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

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Documents</h1>
          <div className="flex items-center gap-2 mt-1 text-gray-400">
            <button onClick={() => setCurrentFolder(null)} className={`hover:text-white ${!currentFolder ? 'font-bold text-white' : ''}`}>Root</button>
            {currentFolder && (
              <>
                <ChevronRight className="w-4 h-4" />
                <span className="font-bold text-white">{folders.find(f => f._id === currentFolder)?.name}</span>
              </>
            )}
          </div>
        </div>
        <button 
          onClick={() => setShowFolderModal(true)}
          className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 max-w-max"
        >
          <Plus className="w-5 h-5" /> New Folder
        </button>
      </header>

      {/* Folders row (only show in root) */}
      {!currentFolder && !search && folders.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {folders.map(f => (
            <div 
              key={f._id} 
              onClick={() => setCurrentFolder(f._id)}
              className="bg-gray-800/50 border border-gray-700 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:bg-gray-700 transition-colors group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Folder className="w-5 h-5 text-brand-accent shrink-0" />
                <span className="text-sm font-medium text-white truncate">{f.name}</span>
              </div>
              <button 
                onClick={(e) => handleDeleteFolder(f._id, e)}
                className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-400 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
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
          isDragging ? 'border-brand-accent bg-brand-accent/5' : 'border-gray-700 bg-gray-800/50 hover:bg-gray-800 hover:border-gray-600'
        }`}
      >
        <input 
          type="file" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileSelect}
        />
        <UploadCloud className={`w-10 h-10 mb-2 ${isDragging ? 'text-brand-accent' : 'text-gray-500'}`} />
        <h3 className="text-base font-bold text-white mb-1">
          {uploading ? 'Uploading...' : 'Click or Drag files to upload'}
        </h3>
        <p className="text-gray-500 text-xs">Max size: {formatSize(maxFileSize)}</p>
      </div>

      <div className="relative w-full md:w-96">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input 
          type="text" 
          placeholder="Search documents..." 
          className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-brand-accent transition-colors"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-accent border-b-2"></div>
        </div>
      ) : documents.length === 0 ? (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-12 text-center">
          <File className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-300">No documents found</h3>
          <p className="text-gray-500 mt-2">Upload a file to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {documents.map(doc => (
            <div key={doc._id} className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex flex-col group transition-all hover:border-gray-500 hover:shadow-lg relative overflow-hidden">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-gray-900 rounded-lg shrink-0">
                  {getFileIcon(doc.fileType)}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-white truncate text-sm" title={doc.originalName}>{doc.originalName}</h3>
                  <p className="text-xs text-gray-500 truncate">{formatSize(doc.size)} • {doc.fileType}</p>
                </div>
              </div>
              
              <div className="mt-auto pt-3 border-t border-gray-700/50 flex justify-between items-center text-xs text-gray-400">
                <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a 
                    href={`/api/documents/${doc._id}/download`} 
                    download
                    className="p-1.5 hover:bg-gray-700 hover:text-white rounded text-gray-300 transition-colors flex items-center justify-center" 
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  <button onClick={() => handleDelete(doc._id)} className="p-1.5 hover:bg-gray-700 hover:text-red-400 rounded text-gray-300 transition-colors" title="Delete">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Folder Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">New Folder</h2>
              <button onClick={() => setShowFolderModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5"/></button>
            </div>
            <form onSubmit={handleCreateFolder} className="p-6 space-y-4">
              <div>
                <input 
                  type="text" 
                  autoFocus
                  required
                  placeholder="Folder Name"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setShowFolderModal(false)} className="px-4 py-2 text-gray-300 hover:text-white">Cancel</button>
                <button type="submit" className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-6 py-2 rounded-lg font-medium">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
