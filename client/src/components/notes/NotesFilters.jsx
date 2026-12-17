import React from 'react';
import {
  Box,
  Button,
  OutlinedInput,
  InputAdornment,
  IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import GridViewIcon from '@mui/icons-material/GridView';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';

const FILTERS = [
  { id: 'all', label: 'All Notes', icon: GridViewIcon },
  { id: 'pinned', label: 'Pinned', icon: PushPinOutlinedIcon },
  { id: 'recent', label: 'Recent', icon: AccessTimeIcon },
  { id: 'archived', label: 'Archived', icon: ArchiveOutlinedIcon },
];

export default function NotesFilters({
  search,
  onSearchChange,
  activeFilter,
  onFilterChange,
  counts = {},
}) {
  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5 mb-6">
      {/* Search Input using MUI OutlinedInput */}
      <div className="relative flex-1 max-w-md">
        <OutlinedInput
          placeholder="Search your notes..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          size="small"
          fullWidth
          startAdornment={
            <InputAdornment position="start">
              <SearchIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
            </InputAdornment>
          }
          endAdornment={
            search ? (
              <InputAdornment position="end">
                <IconButton 
                  size="small" 
                  onClick={() => onSearchChange('')} 
                  edge="end"
                  aria-label="Clear search"
                  sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </InputAdornment>
            ) : null
          }
          sx={{
            borderRadius: 2.5,
            bgcolor: 'background.paper',
            fontSize: '0.875rem',
            '& fieldset': {
              borderColor: 'divider',
              transition: 'border-color 0.2s',
            },
            '&:hover fieldset': {
              borderColor: 'text.secondary',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#FF3E00 !important',
              borderWidth: '1.5px',
            }
          }}
        />
      </div>

      {/* Filter Tabs using MUI Buttons */}
      <Box 
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          p: 0.5,
          borderRadius: 2.5,
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          overflowX: 'auto',
          maxWidth: '100%',
        }}
      >
        {FILTERS.map((f) => {
          const Icon = f.icon;
          const isActive = activeFilter === f.id;
          const count = counts[f.id];

          return (
            <Button
              key={f.id}
              onClick={() => onFilterChange(f.id)}
              size="small"
              startIcon={<Icon sx={{ fontSize: 16, color: isActive ? '#FFFFFF' : 'text.secondary' }} />}
              sx={{
                borderRadius: 2,
                px: 1.75,
                py: 0.65,
                fontSize: '0.785rem',
                fontWeight: 600,
                textTransform: 'none',
                whiteSpace: 'nowrap',
                bgcolor: isActive ? '#FF3E00' : 'transparent',
                color: isActive ? '#FFFFFF' : 'text.secondary',
                boxShadow: isActive ? '0 2px 8px rgba(255, 62, 0, 0.35)' : 'none',
                transition: 'all 0.18s ease-in-out',
                '&:hover': {
                  bgcolor: isActive ? '#FF5722' : 'action.hover',
                  color: isActive ? '#FFFFFF' : 'text.primary',
                  '& .MuiSvgIcon-root': {
                    color: isActive ? '#FFFFFF' : 'text.primary',
                  }
                }
              }}
            >
              <span>{f.label}</span>
              {typeof count === 'number' && count > 0 && (
                <Box
                  component="span"
                  sx={{
                    ml: 0.85,
                    px: 0.85,
                    py: 0.15,
                    borderRadius: 10,
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    fontFamily: 'monospace',
                    bgcolor: isActive ? 'rgba(255, 255, 255, 0.25)' : 'action.selected',
                    color: isActive ? '#FFFFFF' : 'text.secondary',
                    lineHeight: 1.2,
                  }}
                >
                  {count}
                </Box>
              )}
            </Button>
          );
        })}
      </Box>
    </div>
  );
}
