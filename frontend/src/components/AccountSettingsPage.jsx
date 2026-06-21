import React, { useState, useRef, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useToast } from '../context/ToastContext';
import { apiFetch } from '../lib/api';
import { 
  Zap, 
  Home, 
  BookOpen, 
  BarChart3, 
  Users, 
  Trophy, 
  Settings, 
  Bell, 
  Search, 
  Camera, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  Smartphone, 
  ChevronDown, 
  HelpCircle,
  Globe,
  Monitor,
  Sun,
  Moon,
  CheckCircle,
  AlertCircle,
  X,
  Loader2
} from 'lucide-react';

const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

const AccountSettingsPage = ({ isDarkMode, setIsDarkMode, onNavigate }) => {
  const { user, refreshUser } = useAuth();
  const { toggleNotifications, notifUnreadCount, setPanelPosition, setTriggerEl } = useNotifications();
  const { addToast } = useToast();
  const notifBtnRef = useRef(null);
  
  const [activeTab, setActiveTab] = useState('Profile');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const fileInputRef = useRef(null);
  // Custom Avatar States
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const [isDeletingAvatar, setIsDeletingAvatar] = useState(false);

  const profileRef = useRef(null);
  const securityRef = useRef(null);
  const preferencesRef = useRef(null);

  const tabs = ['Profile', 'Security', 'Preferences'];

  const scrollToSection = (tab) => {
    setActiveTab(tab);
    if (tab === 'Profile' && profileRef.current) profileRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (tab === 'Security' && securityRef.current) securityRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (tab === 'Preferences' && preferencesRef.current) preferencesRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const [profileData, setProfileData] = useState({
    full_name: '',
    email: '',
    username: '',
    phone: '',
    bio: '',
    interests: '',
    reading_level: 'beginner',
    avatar_url: null
  });

  const [originalData, setOriginalData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingSecurity, setIsEditingSecurity] = useState(false);
  const [isEditingPreferences, setIsEditingPreferences] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null); // { type: 'success'|'error', text }

  const handleUpdatePassword = async () => {
    const { current_password, new_password, confirm_password } = passwordData;
    if (!current_password || !new_password) {
      return setPasswordMessage({ type: 'error', text: 'Fill in all password fields.' });
    }
    if (new_password.length < 6) {
      return setPasswordMessage({ type: 'error', text: 'New password must be at least 6 characters.' });
    }
    if (new_password !== confirm_password) {
      return setPasswordMessage({ type: 'error', text: 'Passwords do not match.' });
    }
    setChangingPassword(true);
    setPasswordMessage(null);
    try {
      const res = await apiFetch('/api/auth/change-password', {
        method: 'PUT',
        body: JSON.stringify({ current_password, new_password }),
      });
      const data = await res.json();
      if (res.ok) {
        setPasswordMessage({ type: 'success', text: 'Password updated successfully.' });
        setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
      } else {
        setPasswordMessage({ type: 'error', text: data.error || 'Failed to update password.' });
      }
    } catch {
      setPasswordMessage({ type: 'error', text: 'Network error. Try again.' });
    } finally {
      setChangingPassword(false);
    }
  };

  const [notifications, setNotifications] = useState({
    progress: true,
    push: false,
    community: true
  });



  useEffect(() => {
    if (user) {
      const profile = Array.isArray(user.user_profiles) ? user.user_profiles[0] : user.user_profiles;
      const initial = {
        full_name: user.full_name || '',
        email: user.email || '',
        username: user.username || '',
        phone: user.phone || '',
        bio: user.bio || '',
        interests: profile?.interests?.join(', ') || '',
        reading_level: profile?.reading_level || 'beginner',
        avatar_url: user.avatar_url || null
      };
      setProfileData(initial);
      setOriginalData(initial);
      setAvatarUrl(user.avatar_url || null);
      
      if (profile?.preferences?.notifications) {
        setNotifications(profile.preferences.notifications);
      }
    }
  }, [user]);

  const hasChanges = JSON.stringify(profileData) !== JSON.stringify(originalData);

  const handleProfileChange = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const handleCancel = () => {
    setProfileData(originalData);
    setIsEditingProfile(false);
  };

  const handleSave = async () => {
    if (profileData.phone && !/^\+?[\d\s-]{7,15}$/.test(profileData.phone.trim())) {
      addToast({ message: 'Please enter a valid phone number (7-15 digits)', type: 'error' });
      return;
    }

    setIsSaving(true);
    try {
      const interestsArray = profileData.interests.split(',').map(s => s.trim()).filter(Boolean);

      const res = await apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: profileData.full_name,
          username: profileData.username,
          phone: profileData.phone,
          bio: profileData.bio,
          interests: interestsArray,
          reading_level: profileData.reading_level,
          avatar_url: profileData.avatar_url,
          preferences: {
            theme: isDarkMode ? 'dark' : 'light',
            notifications: notifications
          }
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save profile');
      }
      setOriginalData(profileData);
      setIsEditingProfile(false);
      await refreshUser();
    } catch (err) {
      console.error(err);
      addToast({ message: 'Failed to save changes: ' + err.message, type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUpdatingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const uploadRes = await apiFetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.json();
        throw new Error(err.error || 'Failed to upload image');
      }

      const { url } = await uploadRes.json();

      const res = await apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ avatar_url: url }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update avatar');
      }

      setProfileData(prev => ({ ...prev, avatar_url: url }));
      setOriginalData(prev => ({ ...prev, avatar_url: url }));

      window.dispatchEvent(new CustomEvent('avatarUpdated', { detail: url }));
    } catch (err) {
      console.error(err);
      addToast({ message: 'Error updating avatar: ' + err.message, type: 'error' });
    } finally {
      setIsUpdatingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteAvatar = async () => {
    setIsDeletingAvatar(true);
    try {
      const res = await apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ avatar_url: null })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to remove avatar');
      }

      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setProfileData(prev => ({ ...prev, avatar_url: null }));
      setOriginalData(prev => ({ ...prev, avatar_url: null }));
      
      window.dispatchEvent(new CustomEvent('avatarUpdated', { detail: null }));
      setIsDeleteModalOpen(false);
    } catch (err) {
      console.error(err);
      addToast({ message: 'Error removing avatar: ' + err.message, type: 'error' });
    } finally {
      setIsDeletingAvatar(false);
    }
  };

  const handleThemeToggle = async (e) => {
    const newTheme = !isDarkMode;

    const applyTheme = () => {
      setIsDarkMode(newTheme);
    };

    if (document.startViewTransition) {
      document.documentElement.classList.add('theme-transitioning');

      const transition = document.startViewTransition(() => {
        flushSync(() => applyTheme());
      });

      transition.finished.then(() => {
        document.documentElement.classList.remove('theme-transitioning');
      });
    } else {
      applyTheme();
    }

    try {
      apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          preferences: {
            theme: newTheme ? 'dark' : 'light',
            notifications: notifications
          }
        })
      }).catch(err => console.error('Failed to sync theme preference:', err));
    } catch (err) {
      console.error('Failed to sync theme preference:', err);
    }
  };

  const toggleNotification = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <>
      <div className="flex-1 flex flex-col min-h-screen">
        
        {/* Header */}
        <header className="bg-bg2/80 backdrop-blur-xl border-b border-border sticky top-0 z-30">
          <div className="px-8 py-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-display font-bold text-text leading-tight">Account Settings</h1>
              <p className="text-text3 text-sm mt-1">Manage your profile and preferences</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                ref={(el) => { notifBtnRef.current = el; setTriggerEl(el); }}
                onClick={() => {
                  const rect = notifBtnRef.current?.getBoundingClientRect();
                  if (rect) {
                    setPanelPosition({
                      top: rect.bottom + 8,
                      right: window.innerWidth - rect.right,
                    });
                  }
                  toggleNotifications();
                }}
                className="relative w-10 h-10 rounded-xl bg-bg border border-border hover:bg-bg2 flex items-center justify-center text-text2 transition-all"
              >
                <i className="fa-solid fa-bell text-text2 text-lg"></i>
                {notifUnreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-bg2"></span>
                )}
              </button>
            </div>
          </div>

          {/* Settings Navigation Tabs */}
          <div className="px-8 border-t border-border">
            <div className="flex gap-8 overflow-x-auto no-scrollbar">
              {tabs.map((tab) => (
                <button 
                  key={tab}
                  onClick={() => scrollToSection(tab)}
                  className={`px-2 py-4 text-sm font-semibold transition-all whitespace-nowrap border-b-2 ${activeTab === tab ? 'text-accent border-accent' : 'text-text3 border-transparent hover:text-text hover:border-border'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Settings Content */}
        <div className="p-8 space-y-6 max-w-5xl">
          
          {/* Profile Section */}
          <section ref={profileRef} className="bg-bg2 rounded-3xl p-10 sm:p-12 border border-border shadow-sm scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <h2 className="text-xl font-display font-bold text-text">Profile Information</h2>
              {!isEditingProfile ? (
                <button onClick={() => setIsEditingProfile(true)} className="px-5 py-2 bg-accent/10 text-accent hover:bg-accent hover:text-white rounded-xl text-sm font-bold transition-all border border-accent/20">
                  Edit Profile
                </button>
              ) : (
                <button onClick={() => setIsEditingProfile(false)} className="px-5 py-2 bg-bg3 text-text2 hover:text-text rounded-xl text-sm font-bold transition-all border border-border">
                  Done Editing
                </button>
              )}
            </div>
            
            {isEditingProfile ? (
              <>
                {/* Avatar Section */}
                <div className="flex flex-col sm:flex-row items-start gap-6 mb-8 pb-8 border-b border-border">
                  <div className="relative group">
                    {profileData.avatar_url ? (
                      <img src={profileData.avatar_url} alt="Profile" className="w-24 h-24 rounded-full shadow-md object-cover" />
                    ) : (
                      <div className="w-24 h-24 rounded-full shadow-md bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                        <span className="text-3xl font-bold text-white uppercase">{profileData.full_name?.[0] || '?'}</span>
                      </div>
                    )}
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white shadow-lg hover:shadow-purple-500/30 transition-all transform group-hover:scale-110"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex-1">
                    <p className="text-text font-semibold mb-2">Profile Photo</p>
                    <p className="text-text3 text-sm mb-4">Upload a photo from your device. Recommended: 400x400px.</p>
                    <div className="flex gap-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUpdatingAvatar}
                        className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
                      >
                        {isUpdatingAvatar ? (
                          <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                        ) : (
                          <><Camera className="w-4 h-4" /> Upload new photo</>
                        )}
                      </button>
                      <button 
                        onClick={() => setIsDeleteModalOpen(true)}
                        className="px-6 py-2.5 bg-bg3 hover:bg-border text-text2 rounded-xl font-medium text-sm transition-all"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { key: 'full_name', label: 'Full Name', type: 'text' },
                    { key: 'email', label: 'Email Address', type: 'email' },
                    { key: 'username', label: 'Username', type: 'text' },
                    { key: 'phone', label: 'Phone Number', type: 'tel' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-sm font-semibold text-text2 mb-2">{field.label}</label>
                      <input 
                        type={field.type} 
                        value={profileData[field.key]}
                        onChange={(e) => handleProfileChange(field.key, e.target.value)}
                        className="w-full px-4 py-3 bg-bg2 border border-border rounded-xl text-text focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-light transition-all"
                      />
                    </div>
                  ))}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-text mb-2">Bio</label>
                    <textarea 
                      rows="4" 
                      value={profileData.bio}
                      onChange={(e) => handleProfileChange('bio', e.target.value)}
                      className="w-full px-4 py-3 bg-bg2 border border-border rounded-xl text-text focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-light transition-all resize-none leading-relaxed"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-text mb-2">Interests (comma separated)</label>
                    <input 
                      type="text" 
                      value={profileData.interests}
                      onChange={(e) => handleProfileChange('interests', e.target.value)}
                      placeholder="e.g. ai, web, data"
                      className="w-full px-4 py-3 bg-bg2 border border-border rounded-xl text-text focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-light transition-all"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-text mb-2">Reading Level</label>
                    <div className="relative">
                      <select 
                        value={profileData.reading_level}
                        onChange={(e) => handleProfileChange('reading_level', e.target.value)}
                        className="w-full px-4 py-3 bg-bg2 border border-border rounded-xl text-text focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-light transition-all appearance-none"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                      <ChevronDown className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-text3 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col sm:flex-row items-start gap-8">
                {/* Read-only Avatar */}
                <div className="relative shrink-0">
                 {profileData.avatar_url ? (
                   <img src={profileData.avatar_url} alt="Profile" className="w-28 h-28 sm:w-32 sm:h-32 rounded-full shadow-md object-cover border-4 border-bg" />
                 ) : (
                   <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full shadow-md bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center border-4 border-bg">
                     <span className="text-4xl sm:text-5xl font-bold text-white uppercase">{profileData.full_name?.[0] || '?'}</span>
                   </div>
                 )}
                </div>
                
                <div className="flex-1 space-y-5 w-full">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-text font-display tracking-tight mb-1">{profileData.full_name || 'Anonymous User'}</h3>
                    <p className="text-accent font-medium">@{profileData.username || 'username'}</p>
                  </div>
                  
                  {profileData.bio && (
                    <p className="text-text2 leading-relaxed bg-bg/50 p-4 rounded-xl border border-border/50 text-sm">{profileData.bio}</p>
                  )}
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-8 pt-4">
                    <div>
                      <p className="text-xs font-bold text-text3 uppercase tracking-widest mb-2">Email Address</p>
                      <p className="text-text font-medium text-base truncate">{profileData.email || 'Not provided'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-text3 uppercase tracking-widest mb-2">Phone Number</p>
                      <p className="text-text font-medium text-base">{profileData.phone || 'Not provided'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-text3 uppercase tracking-widest mb-2">Reading Level</p>
                      <span className="px-3.5 py-1.5 bg-accent-soft text-accent rounded-lg text-sm font-bold capitalize inline-block">{profileData.reading_level || 'Beginner'}</span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-text3 uppercase tracking-widest mb-2">Interests</p>
                      <div className="flex flex-wrap gap-2.5 mt-1">
                        {profileData.interests ? profileData.interests.split(',').map((interest, idx) => (
                          <span key={idx} className="px-3 py-1.5 bg-bg3 text-text2 rounded-md text-sm font-semibold whitespace-nowrap">
                            {interest.trim()}
                          </span>
                        )) : <span className="text-text3 italic text-sm">None added</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Security Section */}
          <section ref={securityRef} className="bg-bg2 rounded-3xl p-10 sm:p-12 border border-border shadow-sm scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-display font-bold text-text">Security & Password</h2>
                <span className="px-3 py-1.5 bg-green-500/10 text-green-500 rounded-full text-xs font-bold border border-green-500/20 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Secure
                </span>
              </div>
              {!isEditingSecurity ? (
                <button onClick={() => setIsEditingSecurity(true)} className="px-5 py-2 bg-accent/10 text-accent hover:bg-accent hover:text-white rounded-xl text-sm font-bold transition-all border border-accent/20">
                  Change Password
                </button>
              ) : (
                <button onClick={() => setIsEditingSecurity(false)} className="px-5 py-2 bg-bg3 text-text2 hover:text-text rounded-xl text-sm font-bold transition-all border border-border">
                  Done Editing
                </button>
              )}
            </div>
            
            {!isEditingSecurity ? (
              <div className="flex items-center gap-4 py-2">
                <div className="flex-1">
                  <p className="text-text font-semibold text-lg mb-1">Password</p>
                  <div className="flex items-center gap-2">
                    <span className="text-text3 tracking-[0.25em] text-lg mt-1">••••••••••••••••</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-text2 mb-2">Current Password</label>
                <div className="relative">
                  <input 
                    type={showCurrentPassword ? 'text' : 'password'}
                    placeholder="Enter current password"
                    value={passwordData.current_password}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, current_password: e.target.value }))}
                    className="w-full px-4 py-3 bg-bg2 border border-border rounded-xl text-text focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-light transition-all pr-12"
                  />
                  <button 
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text3 hover:text-text2 transition-colors"
                  >
                    {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-text2 mb-2">New Password</label>
                  <div className="relative">
                    <input 
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder="Enter new password"
                      value={passwordData.new_password}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, new_password: e.target.value }))}
                      className="w-full px-4 py-3 bg-bg2 border border-border rounded-xl text-text focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-light transition-all pr-12"
                    />
                    <button 
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-text3 hover:text-text2 transition-colors"
                    >
                      {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text2 mb-2">Confirm New Password</label>
                  <div className="relative">
                    <input 
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm new password"
                      value={passwordData.confirm_password}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, confirm_password: e.target.value }))}
                      className="w-full px-4 py-3 bg-bg2 border border-border rounded-xl text-text focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-light transition-all pr-12"
                    />
                    <button 
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-text3 hover:text-text2 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
              
              {passwordMessage && (
                <div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 ${
                  passwordMessage.type === 'success'
                    ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                    : 'bg-red-500/10 text-red-500 border border-red-500/20'
                }`}>
                  {passwordMessage.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  {passwordMessage.text}
                </div>
              )}
              <div className="flex justify-between items-center pt-2">
                <button onClick={() => onNavigate?.('ResetPassword')} className="text-sm text-accent hover:text-cyan-500 transition-colors font-medium underline underline-offset-4">Forgot Password?</button>
                <button 
                  onClick={handleUpdatePassword}
                  disabled={changingPassword}
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-semibold text-sm transition-all hover:shadow-lg disabled:opacity-50"
                >
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
              </div>
            )}
          </section>

          {/* Preferences Section */}
          <section ref={preferencesRef} className="bg-bg2 rounded-3xl p-10 sm:p-12 border border-border shadow-sm scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <h2 className="text-xl font-display font-bold text-text">App Preferences & Notifications</h2>
              {!isEditingPreferences ? (
                <button onClick={() => setIsEditingPreferences(true)} className="px-5 py-2 bg-accent/10 text-accent hover:bg-accent hover:text-white rounded-xl text-sm font-bold transition-all border border-accent/20">
                  Edit Preferences
                </button>
              ) : (
                <button onClick={() => setIsEditingPreferences(false)} className="px-5 py-2 bg-bg3 text-text2 hover:text-text rounded-xl text-sm font-bold transition-all border border-border">
                  Done Editing
                </button>
              )}
            </div>
            
            {!isEditingPreferences ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                 <div className="bg-bg p-6 rounded-2xl border border-border">
                   <p className="text-[10px] font-bold text-text3 uppercase tracking-widest mb-3">Theme</p>
                   <div className="flex items-center gap-3">
                     <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-accent-soft text-accent' : 'bg-orange-500/10 text-orange-500'}`}>
                       {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                     </div>
                     <p className="text-text font-bold text-lg">{isDarkMode ? 'Dark Mode' : 'Light Mode'}</p>
                   </div>
                 </div>
                 <div className="bg-bg p-6 rounded-2xl border border-border">
                   <p className="text-[10px] font-bold text-text3 uppercase tracking-widest mb-3">Notifications</p>
                   <div className="flex flex-wrap gap-2">
                     {notifications.progress && <span className="px-3 py-1.5 bg-accent/10 text-accent rounded-lg text-sm font-bold flex items-center gap-1.5"><BarChart3 className="w-3.5 h-3.5" /> Progress</span>}
                     {notifications.push && <span className="px-3 py-1.5 bg-orange-500/10 text-orange-500 rounded-lg text-sm font-bold flex items-center gap-1.5"><Bell className="w-3.5 h-3.5" /> Push</span>}
                     {notifications.community && <span className="px-3 py-1.5 bg-green-500/10 text-green-500 rounded-lg text-sm font-bold flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Community</span>}
                     {!notifications.progress && !notifications.push && !notifications.community && <span className="text-text3 text-sm italic">All disabled</span>}
                   </div>
                 </div>
              </div>
            ) : (
              <div className="space-y-6">
              <div>
                <h3 className="text-lg font-display font-bold text-text mb-4">Appearance</h3>
                <div className="flex items-center justify-between p-4 bg-bg rounded-2xl border border-border hover:border-border transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-accent-soft text-accent' : 'bg-orange-500/10 text-orange-500'}`}>
                      {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="text-text font-bold text-base">Dark Mode</p>
                      <p className="text-text3 text-sm mt-0.5">Toggle between light and dark theme</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleThemeToggle}
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-bg shadow-inner ${isDarkMode ? 'bg-accent' : 'bg-bg3 hover:bg-border'}`}
                  >
                    <span className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${isDarkMode ? 'translate-x-7' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-border">
                <h3 className="text-lg font-display font-bold text-text mb-4">Notification Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { key: 'progress', label: 'Weekly Progress Reports', desc: 'Summary of your learning every week', icon: BarChart3, color: 'purple' },
                    { key: 'push', label: 'Push Notifications', desc: 'Real-time alerts on your device', icon: Bell, color: 'orange' },
                    { key: 'community', label: 'Community Updates', desc: 'Discussions and community events', icon: Users, color: 'green' },
                  ].map((notif) => {
                    const colorMap = {
                      progress: 'bg-accent-soft text-accent',
                      push: 'bg-orange-500/10 text-orange-500',
                      community: 'bg-green-500/10 text-green-500',
                    };
                    const toggleColor = {
                      progress: 'bg-accent',
                      push: 'bg-orange-500',
                      community: 'bg-green-600',
                    };
                    return (
                    <div key={notif.key} className="flex items-center justify-between p-4 bg-bg rounded-2xl border border-border hover:border-border transition-all">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorMap[notif.key]}`}>
                          <notif.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-text font-bold text-base">{notif.label}</p>
                          <p className="text-text3 text-sm mt-0.5">{notif.desc}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => toggleNotification(notif.key)}
                        className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-bg shadow-inner ${notifications[notif.key] ? toggleColor[notif.key] : 'bg-bg3 hover:bg-border'}`}
                      >
                        <span className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${notifications[notif.key] ? 'translate-x-7' : 'translate-x-0'}`} />
                      </button>
                    </div>
                    );
                  })}
                </div>
              </div>
            </div>
            )}
          </section>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4">
            <button onClick={() => onNavigate && onNavigate('Contact')} className="text-sm text-text2 hover:text-accent transition-colors font-medium flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              Need Help? Contact Support
            </button>
            <div className="flex gap-3 w-full sm:w-auto">
              {hasChanges && (
                <>
                  <button onClick={handleCancel} className="flex-1 sm:flex-none px-8 py-3 bg-bg3 hover:bg-border text-text2 rounded-xl font-bold text-sm transition-all border border-border">
                    Cancel
                  </button>
                  <button 
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex-1 sm:flex-none px-10 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-bold text-sm hover:shadow-lg shadow-purple-500/20 transition-all transform hover:-translate-y-0.5 disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </>
              )}
            </div>
          </div>

        </div>

        {/* Modal: Confirm Delete Avatar */}
        {isDeleteModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-bg2 border border-border w-full max-w-sm rounded-3xl p-8 shadow-2xl transform animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 mb-6 mx-auto">
                <Camera className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-display font-bold text-text mb-2 text-center">Remove Profile Photo?</h3>
              <p className="text-text3 text-sm mb-8 text-center leading-relaxed">This will revert your avatar to the default. You can upload a new one anytime.</p>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleDeleteAvatar}
                  disabled={isDeletingAvatar}
                  className="w-full px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-red-500/20 flex items-center justify-center gap-2"
                >
                  {isDeletingAvatar ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Removing...</span>
                    </>
                  ) : (
                    <span>Yes, Remove Photo</span>
                  )}
                </button>
                <button 
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="w-full px-6 py-3 bg-bg3 hover:bg-border text-text2 rounded-xl font-bold text-sm transition-all"
                >
                  Keep Current Photo
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AccountSettingsPage;
