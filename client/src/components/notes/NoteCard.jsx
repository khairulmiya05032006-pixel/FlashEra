import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Tooltip,
  IconButton,
  Menu,
  MenuItem,
  Divider,
} from '@mui/material';
import PushPinIcon from '@mui/icons-material/PushPin';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { getNoteTheme } from '../../utils/noteThemes';

// Format relative date
function formatRelativeTime(dateString) {
  if (!dateString) return 'Just now';
  const date = new Date(dateString);
  const now = new Date();
  const diffSec = Math.floor((now - date) / 1000);

  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}d ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

// Strip HTML tags for clean preview
function stripHtml(html) {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
}

export default function NoteCard({
  note,
  onPinToggle,
  onArchiveToggle,
  onDuplicate,
  onDeleteRequest,
  onOpenThemePicker,
}) {
  const navigate = useNavigate();
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [isHovered, setIsHovered] = useState(false);

  const theme = getNoteTheme(note.color, note.colorType);
  const previewText = stripHtml(note.content);

  const handleCardClick = () => {
    navigate(`/notes/${note._id}`);
  };

  const handleMenuOpen = (e) => {
    e.stopPropagation();
    setMenuAnchor(e.currentTarget);
  };

  const handleMenuClose = (e) => {
    if (e) e.stopPropagation();
    setMenuAnchor(null);
  };

  return (
    <div
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
      }}
      className="group relative flex flex-col justify-between rounded-[18px] p-6 cursor-pointer select-none transition-all duration-200"
      style={{
        minHeight: 220,
        background: theme.gradient,
        border: `1px solid ${isHovered ? theme.hoverBorder : theme.border}`,
        boxShadow: isHovered ? theme.hoverShadow : '0 4px 20px rgba(0,0,0,0.25)',
        transform: isHovered ? 'translateY(-3px)' : 'none',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        overflow: 'hidden',
      }}
    >
      {/* ── Luminous corner reflection effect ── */}
      <div 
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          background: theme.borderGlow,
          opacity: isHovered ? 1 : 0.6,
        }}
      />

      {/* ── Card Top: Title & Controls ── */}
      <div className="relative z-20 flex items-start justify-between gap-3 mb-3">
        <h3 
          className="font-semibold text-[17px] leading-snug transition-colors flex-1"
          style={{ 
            color: theme.text,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {note.title || 'Untitled Note'}
        </h3>

        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          {/* Outer Pin Button — MUI IconButton */}
          <Tooltip title={note.isPinned ? 'Unpin note' : 'Pin note'}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onPinToggle(note);
              }}
              sx={{
                width: 28,
                height: 28,
                borderRadius: 2,
                color: note.isPinned ? '#FF3E00' : 'rgba(255, 255, 255, 0.75)',
                bgcolor: note.isPinned ? 'rgba(255, 62, 0, 0.16)' : 'rgba(255, 255, 255, 0.08)',
                border: 1,
                borderColor: note.isPinned ? 'rgba(255, 62, 0, 0.4)' : 'rgba(255, 255, 255, 0.14)',
                transition: 'all 0.2s',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.22)',
                  color: '#FF3E00',
                  borderColor: '#FF3E00'
                }
              }}
            >
              <PushPinIcon 
                sx={{ 
                  fontSize: 15, 
                  transform: note.isPinned ? 'rotate(0deg)' : 'rotate(45deg)',
                  transition: 'transform 0.2s' 
                }} 
              />
            </IconButton>
          </Tooltip>

          {/* Outer 3-Dots Button — MUI IconButton & Menu */}
          <Tooltip title="More options">
            <IconButton
              size="small"
              aria-label="More options"
              onClick={handleMenuOpen}
              sx={{
                width: 28,
                height: 28,
                borderRadius: 2,
                color: Boolean(menuAnchor) ? '#FF3E00' : 'rgba(255, 255, 255, 0.75)',
                bgcolor: Boolean(menuAnchor) ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.08)',
                border: 1,
                borderColor: Boolean(menuAnchor) ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.14)',
                transition: 'all 0.2s',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.22)',
                  color: '#FF3E00',
                  borderColor: '#FF3E00'
                }
              }}
            >
              <MoreVertIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>

          {/* MUI Dropdown Menu */}
          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={handleMenuClose}
            onClick={(e) => e.stopPropagation()}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              elevation: 6,
              sx: {
                minWidth: 160,
                borderRadius: 2.5,
                mt: 0.75,
                bgcolor: 'var(--color-surface-elevated, #1C1F28)',
                border: '1px solid var(--color-border, #30333D)',
                boxShadow: '0 12px 30px rgba(0,0,0,0.5)',
                py: 0.5,
                '& .MuiMenuItem-root': {
                  fontSize: '0.815rem',
                  py: 0.85,
                  px: 1.5,
                  gap: 1.25,
                  color: 'var(--color-text-primary, #F7F8FA)',
                  transition: 'background-color 0.15s, color 0.15s',
                  '&:hover': {
                    bgcolor: 'rgba(255, 62, 0, 0.08)',
                    color: '#FF3E00',
                    '& .MuiSvgIcon-root': {
                      color: '#FF3E00',
                    }
                  }
                }
              }
            }}
          >
            <MenuItem onClick={(e) => { handleMenuClose(e); onPinToggle(note); }}>
              <PushPinIcon sx={{ fontSize: 15, color: 'text.secondary', transform: note.isPinned ? 'none' : 'rotate(45deg)' }} />
              <span>{note.isPinned ? 'Unpin Note' : 'Pin Note'}</span>
            </MenuItem>
            <MenuItem onClick={(e) => { handleMenuClose(e); onOpenThemePicker(note); }}>
              <PaletteOutlinedIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
              <span>Change Theme</span>
            </MenuItem>
            <MenuItem onClick={(e) => { handleMenuClose(e); onDuplicate(note); }}>
              <ContentCopyIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
              <span>Duplicate</span>
            </MenuItem>
            <MenuItem onClick={(e) => { handleMenuClose(e); onArchiveToggle(note); }}>
              <ArchiveOutlinedIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
              <span>{note.isArchived ? 'Restore' : 'Archive'}</span>
            </MenuItem>
            <Divider sx={{ my: 0.5, borderColor: 'var(--color-border, #30333D)' }} />
            <MenuItem 
              onClick={(e) => { handleMenuClose(e); onDeleteRequest(note._id); }}
              sx={{ 
                color: '#EF4444 !important', 
                '&:hover': { 
                  bgcolor: 'rgba(239, 68, 68, 0.12) !important',
                  color: '#DC2626 !important'
                } 
              }}
            >
              <DeleteOutlineIcon sx={{ fontSize: 15, color: '#EF4444' }} />
              <span>Delete</span>
            </MenuItem>
          </Menu>
        </div>
      </div>

      {/* ── Card Middle: Content Preview ── */}
      <div className="relative z-10 flex-1 mb-4">
        <p 
          className="text-[14px] leading-relaxed font-normal"
          style={{ 
            color: theme.secondaryText,
            display: '-webkit-box',
            WebkitLineClamp: 4,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {previewText || 'Empty note... Click to start writing.'}
        </p>
      </div>

      {/* ── Card Bottom: Tags, Updated Date & Outer Edit Button ── */}
      <div 
        className="relative z-10 flex items-center justify-between pt-3 border-t text-xs transition-colors"
        style={{ borderColor: theme.border }}
      >
        <div className="flex items-center gap-1.5 overflow-hidden flex-1 mr-2">
          {/* Tag Pill */}
          {note.tags && note.tags.length > 0 ? (
            <span
              className="text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0"
              style={{ background: theme.tagBg, color: theme.text }}
            >
              #{note.tags[0]}
            </span>
          ) : (
            <span 
              className="text-[11px] font-medium opacity-80 shrink-0"
              style={{ color: theme.mutedText }}
            >
              General
            </span>
          )}

          <span style={{ color: theme.mutedText }} className="shrink-0">·</span>

          {/* Updated date */}
          <span 
            className="text-[11px] truncate shrink-0"
            style={{ color: theme.mutedText }}
          >
            {formatRelativeTime(note.updatedAt)}
          </span>
        </div>

        {/* Outer Edit Button — MUI IconButton */}
        <Tooltip title="Edit note">
          <IconButton
            size="small"
            aria-label="Edit note"
            onClick={(e) => { 
              e.stopPropagation(); 
              navigate(`/notes/${note._id}`); 
            }}
            sx={{
              width: 28,
              height: 28,
              borderRadius: 2,
              color: theme.accent || '#FF3E00',
              bgcolor: 'rgba(255, 255, 255, 0.08)',
              border: 1,
              borderColor: 'rgba(255, 255, 255, 0.14)',
              transition: 'all 0.2s',
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 0.22)',
                color: '#FF3E00',
                borderColor: '#FF3E00',
                transform: 'scale(1.06)'
              }
            }}
          >
            <EditOutlinedIcon sx={{ fontSize: 15 }} />
          </IconButton>
        </Tooltip>
      </div>
    </div>
  );
}
