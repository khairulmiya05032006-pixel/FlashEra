import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { settingsApi } from '../services/settingsApi';
import FlashEraLogo from '../components/common/FlashEraLogo';
import { 
  Palette, User, Shield, Bell, Sparkles, Plug, HardDrive, HelpCircle, ChevronDown,
  Check, AlertCircle, X, Download, Trash2, RefreshCw, Upload, ExternalLink,
  BookOpen, Video, MessageSquare, Mail, Terminal, FileText, Sun, Moon, Monitor
} from 'lucide-react';

const THEME = {
  canvas: 'var(--color-bg)',
  panel: 'var(--color-surface)',
  card: 'var(--color-surface-elevated)',
  secondary: 'var(--color-surface-secondary)',
  hover: 'var(--color-surface-hover)',
  border: 'var(--color-border)',
  borderStrong: 'var(--color-border-strong)',
  accent: 'var(--color-brand)',
  accentHover: 'var(--color-brand-hover)',
  accentSoft: 'var(--color-brand-soft)',
  text: 'var(--color-text-primary)',
  muted: 'var(--color-text-muted)',
  error: 'var(--color-error, #EF4444)',
};

const TABS = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'account', label: 'Account', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'ai', label: 'AI Assistant', icon: Sparkles },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'data', label: 'Data & Storage', icon: HardDrive },
  { id: 'help', label: 'Help & About', icon: HelpCircle },
];

const COUNTRIES = [
  'United States', 'United Kingdom', 'Canada', 'Australia', 
  'Germany', 'France', 'India', 'Japan', 'Singapore', 'Other'
];

// Helper: Format bytes to human readable format
function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// Toast Alert Banner
const Toast = ({ message, type = 'success', onClose }) => {
  if (!message) return null;
  const isError = type === 'error';
  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '12px 18px', borderRadius: 12,
      background: THEME.panel,
      border: `1px solid ${isError ? THEME.error : THEME.accent}`,
      boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
      color: THEME.text, fontSize: 13, fontWeight: 500,
      animation: 'feDropIn 0.2s ease',
    }}>
      {isError ? (
        <AlertCircle size={18} color={THEME.error} />
      ) : (
        <Check size={18} color={THEME.accent} />
      )}
      <span>{message}</span>
      <button 
        onClick={onClose}
        style={{ background: 'transparent', border: 'none', color: THEME.muted, cursor: 'pointer', padding: 2, display: 'flex' }}
      >
        <X size={14} />
      </button>
    </div>
  );
};

// Reusable Components
const Toggle = ({ checked, onChange, disabled = false }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={() => onChange(!checked)}
    style={{
      width: 42, height: 24, borderRadius: 20, position: 'relative',
      cursor: disabled ? 'not-allowed' : 'pointer',
      background: checked ? THEME.accent : 'var(--color-border-strong)',
      border: 'none', transition: 'background 0.2s', padding: 0,
      opacity: disabled ? 0.6 : 1,
    }}
  >
    <span style={{
      position: 'absolute', top: 2, left: 2, width: 20, height: 20, borderRadius: '50%',
      background: '#FFFFFF', transition: 'transform 0.2s ease',
      transform: checked ? 'translateX(18px)' : 'translateX(0)',
      boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
    }} />
  </button>
);

const Input = ({ label, ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
    {label && <label style={{ fontSize: 13, color: THEME.muted, fontWeight: 500, paddingLeft: 4 }}>{label}</label>}
    <input 
      style={{
        background: THEME.secondary, border: `1px solid ${THEME.border}`, borderRadius: 8,
        padding: '10px 14px', color: THEME.text, fontSize: 14, outline: 'none',
        transition: 'border-color 0.2s', width: '100%'
      }}
      onFocus={e => e.target.style.borderColor = THEME.accent}
      onBlur={e => e.target.style.borderColor = THEME.border}
      {...props} 
    />
  </div>
);

const Select = ({ label, options, value, onChange }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16, position: 'relative' }}>
    {label && <label style={{ fontSize: 13, color: THEME.muted, fontWeight: 500, paddingLeft: 4 }}>{label}</label>}
    <div style={{ position: 'relative' }}>
      <select 
        value={value} 
        onChange={onChange}
        style={{
          appearance: 'none', background: THEME.secondary, border: `1px solid ${THEME.border}`,
          borderRadius: 8, padding: '10px 32px 10px 14px', color: THEME.text, fontSize: 14,
          outline: 'none', cursor: 'pointer', width: '100%', transition: 'border-color 0.2s'
        }}
        onFocus={e => e.target.style.borderColor = THEME.accent}
        onBlur={e => e.target.style.borderColor = THEME.border}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} style={{ background: THEME.panel, color: THEME.text }}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown size={16} color={THEME.muted} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
    </div>
  </div>
);

const SaveButton = ({ onClick, loading = false, label = 'Save Changes' }) => (
  <button 
    onClick={onClick}
    disabled={loading}
    style={{
      background: THEME.accent, color: '#FFFFFF', fontWeight: 600, fontSize: 13,
      padding: '10px 22px', borderRadius: 8, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
      marginTop: 8, transition: 'background 0.2s', opacity: loading ? 0.7 : 1,
      display: 'inline-flex', alignItems: 'center', gap: 8
    }}
    onMouseEnter={e => { if (!loading) e.currentTarget.style.background = THEME.accentHover; }}
    onMouseLeave={e => { if (!loading) e.currentTarget.style.background = THEME.accent; }}
  >
    {loading && <RefreshCw size={14} className="animate-spin" />}
    <span>{loading ? 'Saving...' : label}</span>
  </button>
);

const SectionTitle = ({ title, description }) => (
  <div style={{ marginBottom: 24 }}>
    <h3 style={{ fontSize: 18, fontWeight: 600, color: THEME.text, margin: 0 }}>{title}</h3>
    {description && <p style={{ fontSize: 13, color: THEME.muted, marginTop: 4, margin: 0 }}>{description}</p>}
  </div>
);

const SettingRow = ({ title, description, children }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '16px 0', borderBottom: `1px solid ${THEME.border}`, gap: 16 }}>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 14, fontWeight: 500, color: THEME.text }}>{title}</div>
      {description && <div style={{ fontSize: 13, color: THEME.muted, marginTop: 4, lineHeight: 1.5 }}>{description}</div>}
    </div>
    <div style={{ flexShrink: 0, paddingTop: 2 }}>{children}</div>
  </div>
);

// Modal Dialog Component
const Modal = ({ open, title, onClose, children }) => {
  if (!open) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 10000,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16
    }}>
      <div style={{
        background: THEME.panel, border: `1px solid ${THEME.border}`,
        borderRadius: 16, maxWidth: 540, width: '100%',
        boxShadow: '0 20px 48px rgba(0,0,0,0.25)', overflow: 'hidden'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: `1px solid ${THEME.border}` }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: THEME.text, margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: THEME.muted, cursor: 'pointer', padding: 4 }}>
            <X size={18} />
          </button>
        </div>
        <div style={{ padding: 20 }}>
          {children}
        </div>
      </div>
    </div>
  );
};

// 1. Appearance Settings View
const AppearanceSettings = ({ onShowToast }) => {
  const { theme, setTheme } = useTheme();

  const handleSelectTheme = async (newTheme) => {
    setTheme(newTheme);
    try {
      await settingsApi.updatePreferences({ theme: newTheme });
      onShowToast(`Appearance theme set to ${newTheme}`);
    } catch (err) {
      console.error('Failed to sync theme preference:', err);
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <SectionTitle title="Appearance" description="Customize the look and feel of your FlashEra workspace." />
      
      <div style={{ marginBottom: 24 }}>
        <label style={{ fontSize: 13, color: THEME.muted, fontWeight: 500, display: 'block', marginBottom: 12 }}>Workspace Theme</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
          {[
            { id: 'dark', label: 'Dark', icon: Moon, desc: "FlashEra's dark workspace theme" },
            { id: 'light', label: 'Light', icon: Sun, desc: "FlashEra's light workspace theme" },
            { id: 'system', label: 'System', icon: Monitor, desc: 'Automatically match device appearance' },
          ].map((item) => {
            const isSelected = theme === item.id;
            const Icon = item.icon;
            return (
              <div 
                key={item.id}
                onClick={() => handleSelectTheme(item.id)}
                style={{ 
                  padding: '16px', borderRadius: 12, 
                  border: `1.5px solid ${isSelected ? THEME.accent : THEME.border}`, 
                  background: isSelected ? THEME.accentSoft : THEME.secondary, 
                  cursor: 'pointer', transition: 'all 0.15s ease',
                  display: 'flex', flexDirection: 'column', gap: 10
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon size={16} color={isSelected ? THEME.accent : THEME.muted} />
                    <span style={{ fontSize: 14, fontWeight: 600, color: isSelected ? THEME.accent : THEME.text }}>
                      {item.label}
                    </span>
                  </div>
                  <div style={{ 
                    width: 16, height: 16, borderRadius: '50%', 
                    border: `2px solid ${isSelected ? THEME.accent : THEME.muted}`, 
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'transparent'
                  }}>
                    {isSelected && <div style={{ width: 8, height: 8, borderRadius: '50%', background: THEME.accent }} />}
                  </div>
                </div>
                <p style={{ fontSize: 12, color: THEME.muted, margin: 0, lineHeight: 1.4 }}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Helper to process, resize and compress avatar photos cleanly
const processImageFile = (file) => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      return reject(new Error('Please select a valid image file.'));
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 512;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL(
          file.type === 'image/png' ? 'image/png' : 'image/jpeg',
          0.88
        );
        resolve(compressedDataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};

// 2. Profile Settings View
const ProfileSettings = ({ user, onUpdateUser, onShowToast }) => {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
    jobTitle: user?.jobTitle || '',
    country: user?.country || 'United States',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
  });
  const [loading, setLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const fileInputRef = useRef(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (user && !initializedRef.current) {
      setFormData({
        name: user.name || '',
        username: user.username || '',
        email: user.email || '',
        phone: user.phone || '',
        jobTitle: user.jobTitle || '',
        country: user.country || 'United States',
        bio: user.bio || '',
        avatar: user.avatar || '',
      });
      initializedRef.current = true;
    }
  }, [user]);

  const handleChange = (field, val) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      onShowToast('Name cannot be empty', 'error');
      return;
    }
    try {
      setLoading(true);
      const res = await settingsApi.updateProfile(formData);
      if (res.success && res.data) {
        onUpdateUser(res.data);
        setFormData(prev => ({
          ...prev,
          name: res.data.name || '',
          username: res.data.username || '',
          email: res.data.email || '',
          phone: res.data.phone || '',
          jobTitle: res.data.jobTitle || '',
          country: res.data.country || 'United States',
          bio: res.data.bio || '',
          avatar: res.data.avatar || '',
        }));
        onShowToast('Profile updated successfully!');
      }
    } catch (err) {
      console.error(err);
      onShowToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      onShowToast('Image size must be less than 8MB', 'error');
      return;
    }
    try {
      setPhotoLoading(true);
      const processedUrl = await processImageFile(file);
      handleChange('avatar', processedUrl);
      
      // Auto-save the new avatar immediately to the backend and update global user state
      const updatedData = { ...formData, avatar: processedUrl };
      const res = await settingsApi.updateProfile(updatedData);
      if (res.success && res.data) {
        onUpdateUser(res.data);
        onShowToast('Profile photo updated successfully!');
      }
    } catch (err) {
      console.error(err);
      onShowToast(err.message || 'Failed to process image', 'error');
    } finally {
      setPhotoLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = async () => {
    try {
      setPhotoLoading(true);
      handleChange('avatar', '');
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      const updatedData = { ...formData, avatar: '' };
      const res = await settingsApi.updateProfile(updatedData);
      if (res.success && res.data) {
        onUpdateUser(res.data);
        onShowToast('Profile photo removed!');
      }
    } catch (err) {
      console.error(err);
      onShowToast(err.message || 'Failed to remove photo', 'error');
    } finally {
      setPhotoLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <SectionTitle title="Profile" description="Manage your public profile information." />
      
      {/* Profile Avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 32 }}>
        <div style={{ 
          width: 80, height: 80, borderRadius: '50%', 
          background: THEME.secondary, border: `1px solid ${THEME.border}`, 
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden', flexShrink: 0
        }}>
          {formData.avatar ? (
            <img 
              src={formData.avatar} 
              alt="Avatar" 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
            />
          ) : (
            <span style={{ fontSize: 28, fontWeight: 700, color: THEME.accent }}>
              {(formData.name || 'U').charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handlePhotoSelect} 
            accept="image/png, image/jpeg, image/gif, image/webp" 
            style={{ display: 'none' }} 
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <button 
              type="button"
              disabled={photoLoading}
              onClick={() => fileInputRef.current?.click()}
              style={{ 
                background: THEME.panel, border: `1px solid ${THEME.border}`, color: THEME.text, 
                padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: photoLoading ? 'not-allowed' : 'pointer',
                transition: 'background 0.15s', opacity: photoLoading ? 0.7 : 1, display: 'inline-flex', alignItems: 'center', gap: 6
              }}
              onMouseEnter={e => { if (!photoLoading) e.currentTarget.style.background = THEME.hover; }}
              onMouseLeave={e => { if (!photoLoading) e.currentTarget.style.background = THEME.panel; }}
            >
              {photoLoading && <RefreshCw size={13} className="animate-spin" />}
              <span>{photoLoading ? 'Uploading...' : 'Change Photo'}</span>
            </button>
            {formData.avatar && (
              <button 
                type="button"
                disabled={photoLoading}
                onClick={handleRemovePhoto}
                style={{ 
                  background: 'transparent', border: `1px solid ${THEME.border}`, color: 'var(--color-error, #EF4444)', 
                  padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: photoLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s', opacity: photoLoading ? 0.7 : 1
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                Remove
              </button>
            )}
          </div>
          <p style={{ fontSize: 12, color: THEME.muted, margin: 0 }}>JPG, GIF or PNG. Max size 2MB.</p>
        </div>
      </div>

      {/* Profile Fields */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        <Input 
          label="Full Name" 
          value={formData.name} 
          onChange={e => handleChange('name', e.target.value)} 
          placeholder="Your full name"
        />
        <Input 
          label="Username" 
          value={formData.username} 
          onChange={e => handleChange('username', e.target.value)} 
          placeholder="e.g. johndoe"
        />
        <Input 
          label="Email Address" 
          type="email" 
          disabled
          value={formData.email} 
          title="Email cannot be changed directly"
          style={{ opacity: 0.7, cursor: 'not-allowed' }}
        />
        <Input 
          label="Phone Number" 
          type="tel" 
          value={formData.phone} 
          onChange={e => handleChange('phone', e.target.value)} 
          placeholder="+1 (555) 000-0000" 
        />
        <Input 
          label="Job Title" 
          value={formData.jobTitle} 
          onChange={e => handleChange('jobTitle', e.target.value)} 
          placeholder="e.g. Product Manager" 
        />
        <Select 
          label="Country" 
          options={COUNTRIES.map(c => ({ label: c, value: c }))} 
          value={formData.country} 
          onChange={e => handleChange('country', e.target.value)} 
        />
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 24 }}>
        <label style={{ fontSize: 13, color: THEME.muted, fontWeight: 500, paddingLeft: 4 }}>Bio</label>
        <textarea 
          value={formData.bio}
          onChange={e => handleChange('bio', e.target.value)}
          style={{
            background: THEME.secondary, border: `1px solid ${THEME.border}`, borderRadius: 8, padding: '12px 14px',
            color: THEME.text, fontSize: 14, minHeight: 100, outline: 'none', resize: 'vertical',
            transition: 'border-color 0.2s'
          }}
          placeholder="Write a few sentences about yourself..."
          onFocus={e => e.target.style.borderColor = THEME.accent}
          onBlur={e => e.target.style.borderColor = THEME.border}
        />
      </div>
      
      <SaveButton onClick={handleSave} loading={loading} />
    </div>
  );
};

// 3. Account Settings View (Password & Danger Zone)
const AccountSettings = ({ onShowToast }) => {
  const { logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handlePasswordChange = async () => {
    if (!currentPassword) {
      onShowToast('Please enter your current password', 'error');
      return;
    }
    if (newPassword.length < 6) {
      onShowToast('New password must be at least 6 characters', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      onShowToast('New passwords do not match', 'error');
      return;
    }

    try {
      setLoading(true);
      await settingsApi.updatePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onShowToast('Password changed successfully!');
    } catch (err) {
      onShowToast(err.response?.data?.message || 'Failed to update password', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setDeleteLoading(true);
      await settingsApi.deleteAccount();
      await logout();
      window.location.href = '/login';
    } catch (err) {
      onShowToast('Failed to delete account', 'error');
      setDeleteLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <SectionTitle title="Account" description="Manage your account security and authentication." />
      
      <Input 
        label="Current Password" 
        type="password" 
        placeholder="Enter your current password" 
        value={currentPassword}
        onChange={e => setCurrentPassword(e.target.value)}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 24 }}>
        <Input 
          label="New Password" 
          type="password" 
          placeholder="At least 6 characters" 
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
        />
        <Input 
          label="Confirm New Password" 
          type="password" 
          placeholder="Repeat new password" 
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
        />
      </div>
      <SaveButton onClick={handlePasswordChange} loading={loading} label="Update Password" />

      {/* Danger Zone */}
      <div style={{ marginTop: 48, paddingTop: 32, borderTop: `1px solid ${THEME.border}` }}>
        <SectionTitle title="Danger Zone" description="Irreversible and destructive actions for your account." />
        <div style={{ 
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
          padding: 18, borderRadius: 12, border: '1px solid rgba(239,68,68,0.25)', background: 'rgba(239,68,68,0.04)' 
        }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#EF4444' }}>Delete Account</div>
            <div style={{ fontSize: 13, color: THEME.muted, marginTop: 4 }}>Permanently delete your account and all associated workspace data.</div>
          </div>
          <button 
            type="button"
            onClick={() => setShowDeleteModal(true)}
            style={{ 
              background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.25)', 
              padding: '9px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
              transition: 'background 0.15s'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
          >
            Delete Account
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal open={showDeleteModal} title="Confirm Account Deletion" onClose={() => setShowDeleteModal(false)}>
        <p style={{ fontSize: 14, color: THEME.text, lineHeight: 1.5, margin: '0 0 16px 0' }}>
          Are you sure you want to permanently delete your account? This action <strong>cannot</strong> be undone. All your tasks, notes, calendar events, documents, and notifications will be deleted immediately.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button 
            onClick={() => setShowDeleteModal(false)}
            style={{ padding: '8px 16px', borderRadius: 8, border: `1px solid ${THEME.border}`, background: THEME.panel, color: THEME.text, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button 
            onClick={handleDeleteAccount}
            disabled={deleteLoading}
            style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#EF4444', color: '#FFFFFF', fontSize: 13, fontWeight: 600, cursor: deleteLoading ? 'not-allowed' : 'pointer' }}
          >
            {deleteLoading ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

// 4. Notification Settings View
const NotificationSettings = ({ user, onUpdateUser, onShowToast }) => {
  const [notifs, setNotifs] = useState({
    email: user?.preferences?.notifications?.email ?? true,
    push: user?.preferences?.notifications?.push ?? false,
    summary: user?.preferences?.notifications?.summary ?? true,
    updates: user?.preferences?.notifications?.updates ?? true,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.preferences?.notifications) {
      setNotifs({
        email: user.preferences.notifications.email ?? true,
        push: user.preferences.notifications.push ?? false,
        summary: user.preferences.notifications.summary ?? true,
        updates: user.preferences.notifications.updates ?? true,
      });
    }
  }, [user]);

  const toggle = (k) => { setNotifs(p => ({ ...p, [k]: !p[k] })); };

  const handleSave = async () => {
    try {
      setLoading(true);
      const res = await settingsApi.updatePreferences({ notifications: notifs });
      if (res.success) {
        onUpdateUser({ preferences: { ...user?.preferences, notifications: notifs } });
        onShowToast('Notification preferences saved!');
      }
    } catch (err) {
      onShowToast('Failed to save notification preferences', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <SectionTitle title="Notifications" description="Choose how and when you want to be notified." />
      
      <div style={{ marginBottom: 32 }}>
        <SettingRow title="Email Notifications" description="Receive daily task summaries and event reminders directly to your inbox.">
          <Toggle checked={notifs.email} onChange={() => toggle('email')} />
        </SettingRow>
        <SettingRow title="Push Notifications" description="Get real-time browser alerts when a task is due or a meeting starts.">
          <Toggle checked={notifs.push} onChange={() => toggle('push')} />
        </SettingRow>
        <SettingRow title="Weekly Summary" description="A comprehensive weekly digest of your productivity and completed tasks.">
          <Toggle checked={notifs.summary} onChange={() => toggle('summary')} />
        </SettingRow>
        <SettingRow title="Product Updates" description="Occasional emails about new features and improvements in FlashEra.">
          <Toggle checked={notifs.updates} onChange={() => toggle('updates')} />
        </SettingRow>
      </div>
      <SaveButton onClick={handleSave} loading={loading} />
    </div>
  );
};

// 5. AI Assistant Settings View
const AISettings = ({ user, onUpdateUser, onShowToast }) => {
  const [ai, setAi] = useState({
    pro: user?.preferences?.ai?.pro ?? true,
    deep: user?.preferences?.ai?.deep ?? false,
    write: user?.preferences?.ai?.write ?? true,
    instructions: user?.preferences?.ai?.instructions ?? '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.preferences?.ai) {
      setAi({
        pro: user.preferences.ai.pro ?? true,
        deep: user.preferences.ai.deep ?? false,
        write: user.preferences.ai.write ?? true,
        instructions: user.preferences.ai.instructions ?? '',
      });
    }
  }, [user]);

  const toggle = (k) => { setAi(p => ({ ...p, [k]: !p[k] })); };

  const handleSave = async () => {
    try {
      setLoading(true);
      const res = await settingsApi.updatePreferences({ ai });
      if (res.success) {
        onUpdateUser({ preferences: { ...user?.preferences, ai } });
        onShowToast('AI preferences saved successfully!');
      }
    } catch (err) {
      onShowToast('Failed to save AI preferences', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <SectionTitle title="AI Assistant" description="Configure FlashEra's artificial intelligence capabilities." />
      
      <div style={{ marginBottom: 32 }}>
        <SettingRow title="FlashEra Pro Model" description="Use the most capable, reasoning-heavy AI model for complex tasks and chat.">
          <Toggle checked={ai.pro} onChange={() => toggle('pro')} />
        </SettingRow>
        <SettingRow title="Deep Research Defaults" description="Automatically toggle on Deep Research when summarizing long notes.">
          <Toggle checked={ai.deep} onChange={() => toggle('deep')} />
        </SettingRow>
        <SettingRow title="AI Writing Suggestions" description="Provide inline autocomplete suggestions while typing in the Note Editor.">
          <Toggle checked={ai.write} onChange={() => toggle('write')} />
        </SettingRow>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 24 }}>
        <label style={{ fontSize: 13, color: THEME.muted, fontWeight: 500, paddingLeft: 4 }}>Custom Instructions (Optional)</label>
        <textarea 
          value={ai.instructions}
          onChange={e => setAi(p => ({ ...p, instructions: e.target.value }))}
          style={{ 
            background: THEME.secondary, border: `1px solid ${THEME.border}`, borderRadius: 8, 
            padding: '12px 14px', color: THEME.text, fontSize: 14, minHeight: 120, outline: 'none', resize: 'vertical',
            transition: 'border-color 0.2s'
          }}
          placeholder="How should the AI respond to you? (e.g. Be concise, use bullet points, prioritize action items)"
          onFocus={e => e.target.style.borderColor = THEME.accent}
          onBlur={e => e.target.style.borderColor = THEME.border}
        />
      </div>
      <SaveButton onClick={handleSave} loading={loading} />
    </div>
  );
};

// 6. Integrations Settings View
const IntegrationsSettings = ({ user, onUpdateUser, onShowToast }) => {
  const [integrations, setIntegrations] = useState({
    googleCalendar: user?.preferences?.integrations?.googleCalendar ?? true,
    googleDrive: user?.preferences?.integrations?.googleDrive ?? false,
    slack: user?.preferences?.integrations?.slack ?? false,
  });

  useEffect(() => {
    if (user?.preferences?.integrations) {
      setIntegrations({
        googleCalendar: user.preferences.integrations.googleCalendar ?? true,
        googleDrive: user.preferences.integrations.googleDrive ?? false,
        slack: user.preferences.integrations.slack ?? false,
      });
    }
  }, [user]);

  const toggleIntegration = async (key, name) => {
    const updated = { ...integrations, [key]: !integrations[key] };
    setIntegrations(updated);
    try {
      await settingsApi.updatePreferences({ integrations: updated });
      onUpdateUser({ preferences: { ...user?.preferences, integrations: updated } });
      onShowToast(`${name} ${updated[key] ? 'connected' : 'disconnected'} successfully!`);
    } catch (err) {
      onShowToast(`Failed to update ${name} status`, 'error');
    }
  };

  const APPS = [
    { key: 'googleCalendar', name: 'Google Calendar', desc: 'Sync your calendar events and schedule meetings directly.' },
    { key: 'googleDrive', name: 'Google Drive', desc: 'Attach and preview files directly from Google Drive.' },
    { key: 'slack', name: 'Slack', desc: 'Receive real-time task and meeting updates in your Slack channels.' },
    { key: 'github', name: 'GitHub', desc: 'Link commits, pull requests, and issues to workspace tasks.', comingSoon: true },
  ];

  return (
    <div style={{ maxWidth: 640 }}>
      <SectionTitle title="Integrations" description="Connect FlashEra with your favorite productivity tools." />
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {APPS.map(app => {
          const isConnected = integrations[app.key];
          return (
            <div key={app.name} style={{ background: THEME.panel, border: `1px solid ${THEME.border}`, borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: THEME.secondary, border: `1px solid ${THEME.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                <Plug size={20} color={THEME.accent} />
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: THEME.text, marginBottom: 4 }}>{app.name}</div>
              <div style={{ fontSize: 13, color: THEME.muted, marginBottom: 16, flex: 1, lineHeight: 1.4 }}>{app.desc}</div>
              
              <button 
                type="button"
                disabled={app.comingSoon}
                onClick={() => !app.comingSoon && toggleIntegration(app.key, app.name)}
                style={{
                  width: '100%', padding: '9px', borderRadius: 8, fontSize: 13, fontWeight: 600, 
                  cursor: app.comingSoon ? 'not-allowed' : 'pointer',
                  border: isConnected ? `1px solid rgba(232,80,2,0.3)` : `1px solid ${THEME.border}`,
                  background: isConnected ? THEME.accentSoft : 'transparent',
                  color: isConnected ? THEME.accent : (app.comingSoon ? THEME.muted : THEME.text),
                  transition: 'all 0.2s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                }}
              >
                {isConnected && <Check size={14} />}
                <span>{app.comingSoon ? 'Coming Soon' : isConnected ? 'Connected' : 'Connect'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 7. Data & Storage Settings View
const DataStorageSettings = ({ onShowToast }) => {
  const [storage, setStorage] = useState({ usedBytes: 0, totalBytes: 10 * 1024 * 1024 * 1024, docCount: 0, taskCount: 0, noteCount: 0 });
  const [loading, setLoading] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await settingsApi.getSettings();
      if (res.success && res.data.storage) {
        setStorage(res.data.storage);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleExportData = async () => {
    try {
      onShowToast('Preparing your workspace data export...');
      const blob = await settingsApi.exportData();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `flashera-export-${Date.now()}.json`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      onShowToast('Workspace data exported successfully!');
    } catch (err) {
      onShowToast('Failed to export data', 'error');
    }
  };

  const handleClearCache = () => {
    try {
      sessionStorage.clear();
      onShowToast('Local application cache cleared successfully!');
    } catch (e) {
      onShowToast('Failed to clear cache', 'error');
    }
  };

  const handleClearWorkspaceData = async () => {
    try {
      setLoading(true);
      await settingsApi.clearWorkspaceData();
      setShowClearModal(false);
      await fetchStats();
      onShowToast('Workspace data reset successfully!');
    } catch (err) {
      onShowToast('Failed to clear workspace data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const usedPercentage = Math.min(100, Math.max(1, (storage.usedBytes / storage.totalBytes) * 100)).toFixed(1);

  return (
    <div style={{ maxWidth: 640 }}>
      <SectionTitle title="Data & Storage" description="Manage your workspace usage and data exports." />
      
      {/* Storage Progress Card */}
      <div style={{ background: THEME.panel, border: `1px solid ${THEME.border}`, borderRadius: 16, padding: 20, marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 12 }}>
          <span style={{ color: THEME.text, fontWeight: 500 }}>Storage Usage</span>
          <span style={{ color: THEME.muted }}>{formatBytes(storage.usedBytes)} / {formatBytes(storage.totalBytes)}</span>
        </div>
        <div style={{ height: 8, width: '100%', background: THEME.secondary, borderRadius: 4, overflow: 'hidden', display: 'flex' }}>
          <div style={{ height: '100%', background: THEME.accent, width: `${usedPercentage}%`, transition: 'width 0.3s ease' }}></div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 16, fontSize: 12, color: THEME.muted }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: THEME.accent }}></div> 
            <span>{storage.docCount} Documents</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#3B82F6' }}></div> 
            <span>{storage.taskCount} Tasks</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981' }}></div> 
            <span>{storage.noteCount} Notes</span>
          </div>
        </div>
      </div>

      {/* Export & Cache Actions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 48 }}>
        <button 
          onClick={handleExportData}
          style={{ 
            background: THEME.panel, border: `1px solid ${THEME.border}`, color: THEME.text, 
            padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.15s'
          }}
          onMouseEnter={e => e.currentTarget.style.background = THEME.hover}
          onMouseLeave={e => e.currentTarget.style.background = THEME.panel}
        >
          <Download size={15} />
          <span>Export My Data</span>
        </button>
        <button 
          onClick={handleClearCache}
          style={{ 
            background: THEME.panel, border: `1px solid ${THEME.border}`, color: THEME.text, 
            padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.15s'
          }}
          onMouseEnter={e => e.currentTarget.style.background = THEME.hover}
          onMouseLeave={e => e.currentTarget.style.background = THEME.panel}
        >
          <RefreshCw size={15} />
          <span>Clear Cache</span>
        </button>
      </div>

      {/* Workspace Deletion */}
      <div style={{ paddingTop: 32, borderTop: `1px solid ${THEME.border}` }}>
        <SectionTitle title="Data Deletion" description="Permanently delete tasks, notes, calendar events, and documents." />
        <button 
          onClick={() => setShowClearModal(true)}
          style={{ 
            background: 'rgba(239,68,68,0.08)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.25)', 
            padding: '10px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 8, transition: 'background 0.15s'
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
        >
          <Trash2 size={15} />
          <span>Delete All Workspace Data</span>
        </button>
      </div>

      {/* Confirmation Modal */}
      <Modal open={showClearModal} title="Confirm Workspace Reset" onClose={() => setShowClearModal(false)}>
        <p style={{ fontSize: 14, color: THEME.text, lineHeight: 1.5, margin: '0 0 16px 0' }}>
          Are you sure you want to delete all tasks, notes, calendar events, and documents? Your account and credentials will remain active, but all items will be cleared.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button 
            onClick={() => setShowClearModal(false)}
            style={{ padding: '8px 16px', borderRadius: 8, border: `1px solid ${THEME.border}`, background: THEME.panel, color: THEME.text, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button 
            onClick={handleClearWorkspaceData}
            disabled={loading}
            style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#EF4444', color: '#FFFFFF', fontSize: 13, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'Deleting...' : 'Reset Workspace'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

// 8. Help & About Settings View
const HelpAboutSettings = ({ onShowToast }) => {
  const [activeModal, setActiveModal] = useState(null);
  const [problemText, setProblemText] = useState('');

  const handleReportSubmit = () => {
    if (!problemText.trim()) return;
    onShowToast('Thank you! Your feedback has been submitted to FlashEra Support.');
    setProblemText('');
    setActiveModal(null);
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <SectionTitle title="Help & About" description="Get support, read documentation, and learn more about FlashEra." />
      
      <div style={{ background: THEME.panel, borderRadius: 16, border: `1px solid ${THEME.border}`, overflow: 'hidden', marginBottom: 32 }}>
        {[
          { id: 'docs', label: 'Help Center & Documentation', icon: BookOpen },
          { id: 'tutorials', label: 'Video Tutorials & Quick Guides', icon: Video },
          { id: 'report', label: 'Report a Problem', icon: MessageSquare },
          { id: 'support', label: 'Contact Support', icon: Mail },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <button 
              key={item.id} 
              onClick={() => setActiveModal(item.id)}
              style={{ 
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                width: '100%', padding: '16px 20px', fontSize: 14, color: THEME.text, 
                background: 'transparent', border: 'none', 
                borderTop: i !== 0 ? `1px solid ${THEME.border}` : 'none', 
                cursor: 'pointer', transition: 'background 0.15s' 
              }}
              onMouseEnter={e => e.currentTarget.style.background = THEME.hover}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Icon size={18} color={THEME.accent} />
                <span style={{ fontWeight: 500 }}>{item.label}</span>
              </div>
              <span style={{ color: THEME.muted }}>→</span>
            </button>
          );
        })}
      </div>

      {/* Brand & Build Card */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 32, color: THEME.muted, fontSize: 13 }}>
        <FlashEraLogo variant="wordmark" framed size={38} style={{ marginBottom: 14, borderColor: THEME.border }} />
        <div style={{ fontWeight: 600, color: THEME.text, marginBottom: 4 }}>FlashEra</div>
        <div>Version 2.4.0 (Build 9842)</div>
        <div style={{ marginTop: 16, fontSize: 11 }}>© 2026 FlashEra Inc. All rights reserved.</div>
      </div>

      {/* Help Center Modal */}
      <Modal open={activeModal === 'docs'} title="Help Center & Shortcuts" onClose={() => setActiveModal(null)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: 13, color: THEME.muted, margin: 0 }}>
            Master FlashEra with workspace keyboard shortcuts and features:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { keys: '⌘K / Ctrl+K', label: 'Open Workspace Search' },
              { keys: 'Esc', label: 'Close modals, drawers, and popovers' },
              { keys: 'Enter', label: 'Submit messages or confirm actions' },
              { keys: 'Shift+Enter', label: 'New line in Chat / Note Editor' },
            ].map(shortcut => (
              <div key={shortcut.keys} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: THEME.secondary, borderRadius: 8, fontSize: 13 }}>
                <span style={{ color: THEME.text }}>{shortcut.label}</span>
                <code style={{ background: THEME.panel, padding: '2px 8px', borderRadius: 4, border: `1px solid ${THEME.border}`, color: THEME.accent, fontWeight: 600 }}>{shortcut.keys}</code>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* Video Tutorials Modal */}
      <Modal open={activeModal === 'tutorials'} title="Quick Guides" onClose={() => setActiveModal(null)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { title: 'Getting Started with FlashEra', time: '3 min overview of Tasks, Calendar, and Meetings' },
            { title: 'AI Assistant & Deep Research', time: 'How to extract summaries and interact with AI models' },
            { title: 'Document & Folder Organization', time: 'Tagging, filtering, and sharing workspace files' },
          ].map(tut => (
            <div key={tut.title} style={{ padding: '12px 14px', background: THEME.secondary, borderRadius: 10 }}>
              <div style={{ fontWeight: 600, color: THEME.text, fontSize: 14 }}>{tut.title}</div>
              <div style={{ color: THEME.muted, fontSize: 12, marginTop: 4 }}>{tut.time}</div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Report a Problem Modal */}
      <Modal open={activeModal === 'report'} title="Report a Problem" onClose={() => setActiveModal(null)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p style={{ fontSize: 13, color: THEME.muted, margin: 0 }}>Describe the issue you experienced and our engineering team will investigate.</p>
          <textarea 
            value={problemText}
            onChange={e => setProblemText(e.target.value)}
            style={{
              background: THEME.secondary, border: `1px solid ${THEME.border}`, borderRadius: 8, padding: '10px 14px',
              color: THEME.text, fontSize: 14, minHeight: 110, outline: 'none', resize: 'vertical'
            }}
            placeholder="What happened? What did you expect to happen?"
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button onClick={() => setActiveModal(null)} style={{ padding: '8px 16px', borderRadius: 8, border: `1px solid ${THEME.border}`, background: THEME.panel, color: THEME.text, fontSize: 13, cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleReportSubmit} style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: THEME.accent, color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Send Report</button>
          </div>
        </div>
      </Modal>

      {/* Contact Support Modal */}
      <Modal open={activeModal === 'support'} title="Contact Support" onClose={() => setActiveModal(null)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p style={{ fontSize: 13, color: THEME.muted, margin: 0 }}>Our support team is available 24/7 to assist with your workspace.</p>
          <div style={{ padding: 14, background: THEME.secondary, borderRadius: 10 }}>
            <div style={{ fontSize: 12, color: THEME.muted }}>Official Support Email</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: THEME.accent, marginTop: 2 }}>support@flashera.com</div>
          </div>
          <p style={{ fontSize: 12, color: THEME.muted, margin: 0 }}>Typical response time is under 2 hours during standard business days.</p>
        </div>
      </Modal>
    </div>
  );
};

// Main Settings Component
export default function Settings() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  useEffect(() => {
    const fetchLatestSettings = async () => {
      try {
        const res = await settingsApi.getSettings();
        if (res.success && res.data?.user) {
          updateUser(res.data.user);
        }
      } catch (err) {
        console.error('Failed to load user settings:', err);
      }
    };
    fetchLatestSettings();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast({ message: '', type: 'success' });
    }, 3500);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'appearance': 
        return <AppearanceSettings onShowToast={showToast} />;
      case 'profile': 
        return <ProfileSettings user={user} onUpdateUser={updateUser} onShowToast={showToast} />;
      case 'account': 
        return <AccountSettings onShowToast={showToast} />;
      case 'notifications': 
        return <NotificationSettings user={user} onUpdateUser={updateUser} onShowToast={showToast} />;
      case 'ai': 
        return <AISettings user={user} onUpdateUser={updateUser} onShowToast={showToast} />;
      case 'integrations': 
        return <IntegrationsSettings user={user} onUpdateUser={updateUser} onShowToast={showToast} />;
      case 'data': 
        return <DataStorageSettings onShowToast={showToast} />;
      case 'help': 
        return <HelpAboutSettings onShowToast={showToast} />;
      default: 
        return <ProfileSettings user={user} onUpdateUser={updateUser} onShowToast={showToast} />;
    }
  };

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      
      {/* Settings Header */}
      <div>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: THEME.text, letterSpacing: '-0.02em', margin: 0 }}>Settings</h1>
        <p style={{ fontSize: 14, color: THEME.muted, marginTop: 4, margin: 0 }}>Manage your account, preferences, and FlashEra experience.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px minmax(0, 1fr)', gap: 32, alignItems: 'flex-start' }}>
        
        {/* Navigation Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10,
                  textAlign: 'left', outline: 'none', fontSize: 14, fontWeight: isActive ? 600 : 500, cursor: 'pointer',
                  background: isActive ? 'var(--color-surface-hover)' : 'transparent',
                  color: isActive ? 'var(--color-brand)' : 'var(--color-text-secondary)',
                  border: isActive ? '1px solid var(--color-border)' : '1px solid transparent',
                  transition: 'all 0.15s ease',
                  width: '100%'
                }}
                onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'var(--color-surface-hover)'; e.currentTarget.style.color = 'var(--color-text-primary)'; } }}
                onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-text-secondary)'; } }}
              >
                <Icon size={18} color={isActive ? 'var(--color-brand)' : 'var(--color-text-secondary)'} strokeWidth={isActive ? 2.5 : 2} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div style={{ 
          background: THEME.card, 
          border: `1px solid ${THEME.border}`, borderRadius: 16, 
          boxShadow: 'var(--shadow-card)', padding: '32px', minHeight: 480 
        }}>
          {renderContent()}
        </div>

      </div>

      {/* Floating Feedback Toast */}
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

    </div>
  );
}
