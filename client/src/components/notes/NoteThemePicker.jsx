import React, { useState, useEffect } from 'react';
import {
  Button,
  IconButton,
  Tooltip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import CheckIcon from '@mui/icons-material/Check';

import { PRESET_THEMES, getNoteTheme, createCustomTheme } from '../../utils/noteThemes';

export default function NoteThemePicker({
  isOpen,
  onClose,
  initialTheme = 'MIDNIGHT_INDIGO',
  initialColorType = 'PRESET',
  onApplyTheme,
}) {
  const [selectedThemeId, setSelectedThemeId] = useState(initialTheme);
  const [colorType, setColorType] = useState(initialColorType);
  const [customHex, setCustomHex] = useState(initialColorType === 'CUSTOM' ? initialTheme : '#4F46E5');
  const [activeTab, setActiveTab] = useState(initialColorType === 'CUSTOM' ? 'custom' : 'presets');

  useEffect(() => {
    if (isOpen) {
      setSelectedThemeId(initialTheme);
      setColorType(initialColorType);
      if (initialColorType === 'CUSTOM' && initialTheme.startsWith('#')) {
        setCustomHex(initialTheme);
        setActiveTab('custom');
      } else {
        setActiveTab('presets');
      }
    }
  }, [isOpen, initialTheme, initialColorType]);

  if (!isOpen) return null;

  // Active theme object for live preview
  const currentPreviewTheme = activeTab === 'custom'
    ? createCustomTheme(customHex)
    : getNoteTheme(selectedThemeId, 'PRESET');

  const handleApply = () => {
    if (activeTab === 'custom') {
      onApplyTheme({ color: customHex, colorType: 'CUSTOM' });
    } else {
      onApplyTheme({ color: selectedThemeId, colorType: 'PRESET' });
    }
    onClose();
  };

  const handleReset = () => {
    setSelectedThemeId('MIDNIGHT_INDIGO');
    setColorType('PRESET');
    setActiveTab('presets');
  };

  return (
    <div 
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col"
        style={{
          background: 'var(--color-surface-elevated, #1C1F28)',
          color: 'var(--color-text-primary, #F7F8FA)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[rgba(255,62,0,0.12)] border border-[rgba(255,62,0,0.25)] flex items-center justify-center text-[var(--color-brand,#FF3E00)]">
              <PaletteOutlinedIcon sx={{ fontSize: 18 }} />
            </div>
            <div>
              <h3 className="font-semibold text-base leading-tight">Note Theme</h3>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Select a luminous glassmorphic palette</p>
            </div>
          </div>
          
          {/* Close button — MUI IconButton */}
          <Tooltip title="Close">
            <IconButton 
              size="small"
              onClick={onClose}
              sx={{
                color: 'text.secondary',
                borderRadius: 2,
                p: 0.75,
                border: 1,
                borderColor: 'divider',
                '&:hover': {
                  color: 'text.primary',
                  bgcolor: 'action.hover',
                  borderColor: 'text.secondary',
                }
              }}
            >
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </div>

        {/* Live Preview Card */}
        <div className="p-6 pb-2">
          <div className="text-xs uppercase tracking-wider font-semibold text-[var(--color-text-muted)] mb-2.5 flex items-center gap-1.5">
            <AutoAwesomeIcon sx={{ fontSize: 14, color: '#FF3E00' }} /> Live Preview
          </div>

          <div
            className="relative rounded-2xl p-5 overflow-hidden transition-all duration-300"
            style={{
              background: currentPreviewTheme.gradient,
              border: `1px solid ${currentPreviewTheme.border}`,
              boxShadow: currentPreviewTheme.hoverShadow,
              backdropFilter: 'blur(14px)',
            }}
          >
            {/* Luminous corner reflection */}
            <div 
              className="absolute inset-0 pointer-events-none"
              style={{ background: currentPreviewTheme.borderGlow }}
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2">
                <span 
                  className="font-semibold text-base"
                  style={{ color: currentPreviewTheme.text }}
                >
                  Product Roadmap & Architecture
                </span>
                <span 
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: currentPreviewTheme.accent, boxShadow: `0 0 8px ${currentPreviewTheme.glow}` }}
                />
              </div>

              <p 
                className="text-xs leading-relaxed line-clamp-2 mb-3"
                style={{ color: currentPreviewTheme.secondaryText }}
              >
                Review delivery milestones, real-time sync performance, and the next-generation dark glassmorphism design system.
              </p>

              <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: currentPreviewTheme.border }}>
                <span 
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: currentPreviewTheme.tagBg, color: currentPreviewTheme.text }}
                >
                  Strategy · Q4
                </span>
                <span 
                  className="text-[11px]"
                  style={{ color: currentPreviewTheme.mutedText }}
                >
                  Updated 2m ago
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Switcher — MUI Buttons */}
        <div className="px-6 pt-3 flex gap-2">
          <Button
            fullWidth
            onClick={() => setActiveTab('presets')}
            variant={activeTab === 'presets' ? 'contained' : 'outlined'}
            sx={{
              py: 0.9,
              textTransform: 'none',
              fontSize: '0.8rem',
              fontWeight: 600,
              borderRadius: 2,
              bgcolor: activeTab === 'presets' ? '#FF3E00' : 'transparent',
              borderColor: activeTab === 'presets' ? '#FF3E00' : 'divider',
              color: activeTab === 'presets' ? '#FFFFFF' : 'text.secondary',
              boxShadow: activeTab === 'presets' ? '0 2px 8px rgba(255, 62, 0, 0.3)' : 'none',
              '&:hover': {
                bgcolor: activeTab === 'presets' ? '#FF5722' : 'action.hover',
                borderColor: activeTab === 'presets' ? '#FF5722' : 'text.primary',
                color: activeTab === 'presets' ? '#FFFFFF' : 'text.primary',
              }
            }}
          >
            Curated Themes (8)
          </Button>

          <Button
            fullWidth
            onClick={() => setActiveTab('custom')}
            variant={activeTab === 'custom' ? 'contained' : 'outlined'}
            sx={{
              py: 0.9,
              textTransform: 'none',
              fontSize: '0.8rem',
              fontWeight: 600,
              borderRadius: 2,
              bgcolor: activeTab === 'custom' ? '#FF3E00' : 'transparent',
              borderColor: activeTab === 'custom' ? '#FF3E00' : 'divider',
              color: activeTab === 'custom' ? '#FFFFFF' : 'text.secondary',
              boxShadow: activeTab === 'custom' ? '0 2px 8px rgba(255, 62, 0, 0.3)' : 'none',
              '&:hover': {
                bgcolor: activeTab === 'custom' ? '#FF5722' : 'action.hover',
                borderColor: activeTab === 'custom' ? '#FF5722' : 'text.primary',
                color: activeTab === 'custom' ? '#FFFFFF' : 'text.primary',
              }
            }}
          >
            Custom Color
          </Button>
        </div>

        {/* Body content */}
        <div className="p-6 pt-3 max-h-[300px] overflow-y-auto">
          {activeTab === 'presets' ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PRESET_THEMES.map((theme) => {
                const isSelected = selectedThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => {
                      setSelectedThemeId(theme.id);
                      setColorType('PRESET');
                    }}
                    className={`relative p-3 rounded-xl border flex flex-col items-start gap-2 text-left transition-all cursor-pointer ${
                      isSelected 
                        ? 'ring-2 ring-[var(--color-brand,#FF3E00)] scale-[1.02]' 
                        : 'hover:scale-[1.01]'
                    }`}
                    style={{
                      background: theme.gradient,
                      borderColor: isSelected ? 'var(--color-brand, #FF3E00)' : theme.border,
                      boxShadow: isSelected ? theme.hoverShadow : 'none',
                    }}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div 
                        className="w-4 h-4 rounded-full border border-white/30"
                        style={{ backgroundColor: theme.accent }}
                      />
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-[var(--color-brand,#FF3E00)] text-white flex items-center justify-center">
                          <CheckIcon sx={{ fontSize: 12, strokeWidth: 2 }} />
                        </div>
                      )}
                    </div>
                    <span 
                      className="text-xs font-medium leading-tight"
                      style={{ color: theme.text }}
                    >
                      {theme.name}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-semibold text-[var(--color-text-secondary)] block mb-1.5">
                  Pick Custom Hue
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={customHex}
                    onChange={(e) => setCustomHex(e.target.value)}
                    className="w-12 h-10 rounded-lg cursor-pointer bg-transparent border border-[var(--color-border)] p-1"
                  />
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={customHex}
                      onChange={(e) => {
                        let val = e.target.value;
                        if (!val.startsWith('#')) val = '#' + val;
                        setCustomHex(val);
                      }}
                      placeholder="#1E1B4B"
                      className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm font-mono text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-brand,#FF3E00)]"
                    />
                  </div>
                </div>
              </div>

              {/* Quick suggestions */}
              <div>
                <span className="text-[11px] font-semibold text-[var(--color-text-muted)] block mb-2 uppercase">
                  Suggested Dark Hues
                </span>
                <div className="flex flex-wrap gap-2">
                  {['#1E1B4B', '#0F172A', '#1E293B', '#111827', '#1F2937', '#312E81', '#4C1D95', '#064E3B', '#701A75', '#3E1F1A'].map((hex) => (
                    <button
                      key={hex}
                      onClick={() => setCustomHex(hex)}
                      className={`w-7 h-7 rounded-lg border transition-transform cursor-pointer ${
                        customHex.toUpperCase() === hex.toUpperCase() ? 'scale-110 ring-2 ring-[var(--color-brand,#FF3E00)]' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: hex, borderColor: 'rgba(255,255,255,0.2)' }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer — MUI Buttons */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[var(--color-border)] bg-black/10">
          <Button
            size="small"
            onClick={handleReset}
            startIcon={<RestartAltIcon sx={{ fontSize: 16 }} />}
            sx={{
              textTransform: 'none',
              fontSize: '0.785rem',
              color: 'text.secondary',
              '&:hover': {
                color: 'text.primary',
                bgcolor: 'action.hover',
              }
            }}
          >
            Reset Default
          </Button>

          <div className="flex items-center gap-2.5">
            <Button
              size="small"
              onClick={onClose}
              sx={{
                textTransform: 'none',
                fontSize: '0.8rem',
                fontWeight: 500,
                color: 'text.secondary',
                borderRadius: 2,
                px: 2,
                py: 0.75,
                border: 1,
                borderColor: 'divider',
                '&:hover': {
                  color: 'text.primary',
                  bgcolor: 'action.hover',
                  borderColor: 'text.secondary',
                }
              }}
            >
              Cancel
            </Button>

            <Button
              size="small"
              variant="contained"
              onClick={handleApply}
              sx={{
                textTransform: 'none',
                fontSize: '0.8rem',
                fontWeight: 600,
                borderRadius: 2,
                px: 2.5,
                py: 0.75,
                bgcolor: '#FF3E00',
                color: '#FFFFFF',
                boxShadow: '0 2px 8px rgba(255, 62, 0, 0.35)',
                '&:hover': {
                  bgcolor: '#FF5722',
                  boxShadow: '0 4px 12px rgba(255, 62, 0, 0.45)',
                }
              }}
            >
              Apply Theme
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
