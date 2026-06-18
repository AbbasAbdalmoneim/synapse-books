import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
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
  Mail, 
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
  
  const [activeTab, setActiveTab] = useState('Profile');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Custom Avatar Modal States
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [newAvatarUrl, setNewAvatarUrl] = useState('');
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
    email: true,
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
  };

  const handleSave = async () => {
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
      await refreshUser();
    } catch (err) {
      console.error(err);
      alert('Failed to save changes: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateAvatar = async () => {
    if (!newAvatarUrl.trim()) return;
    setIsUpdatingAvatar(true);
    try {
      const res = await apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ avatar_url: newAvatarUrl })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update avatar');
      }

      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setProfileData(prev => ({ ...prev, avatar_url: newAvatarUrl }));
      setOriginalData(prev => ({ ...prev, avatar_url: newAvatarUrl }));
      
      window.dispatchEvent(new CustomEvent('avatarUpdated', { detail: newAvatarUrl }));
      
      setIsUrlModalOpen(false);
      setNewAvatarUrl('');
    } catch (err) {
      console.error(err);
      alert('Error updating avatar: ' + err.message);
    } finally {
      setIsUpdatingAvatar(false);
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
      alert('Error removing avatar: ' + err.message);
    } finally {
      setIsDeletingAvatar(false);
    }
  };

  const handleThemeToggle = async () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);

    try {
      await apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          preferences: {
            theme: newTheme ? 'dark' : 'light',
            notifications: notifications
          }
        })
      });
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
              <button className="w-10 h-10 rounded-xl bg-bg border border-border hover:bg-bg2 flex items-center justify-center text-text2 transition-all relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-bg2"></span>
              </button>
              <button className="w-10 h-10 rounded-xl bg-bg border border-border hover:bg-bg2 flex items-center justify-center text-text2 transition-all">
                <Search className="w-5 h-5" />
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
          <section ref={profileRef} className="bg-bg2 rounded-3xl p-8 border border-border shadow-sm scroll-mt-24">
            <h2 className="text-xl font-display font-bold text-text mb-6">Profile Information</h2>
            
            {/* Avatar Section */}
            <div className="flex flex-col sm:flex-row items-start gap-6 mb-8 pb-8 border-b border-border">
              <div className="relative group">
                <img src={profileData.avatar_url || "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg"} alt="Profile" className="w-24 h-24 rounded-full shadow-md object-cover" />
                <button 
                  onClick={() => setIsUrlModalOpen(true)}
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white shadow-lg hover:shadow-purple-500/30 transition-all transform group-hover:scale-110"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1">
                <p className="text-text font-semibold mb-2">Profile Photo</p>
                <p className="text-text3 text-sm mb-4">Provide a new photo URL or remove the current one. Recommended: 400x400px.</p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setIsUrlModalOpen(true)}
                    className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all"
                  >
                    Upload new photo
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
          </section>

          {/* Security Section */}
          <section ref={securityRef} className="bg-bg2 rounded-3xl p-8 border border-border shadow-sm scroll-mt-24">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-display font-bold text-text">Security & Password</h2>
              <span className="px-3 py-1.5 bg-green-500/10 text-green-500 rounded-full text-xs font-bold border border-green-500/20 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Secure
              </span>
            </div>
            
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

            <div className="mt-8 pt-8 border-t border-border">
              <h3 className="text-lg font-display font-bold text-text mb-4">Two-Factor Authentication</h3>
              <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-bg rounded-2xl border border-border gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent-soft flex items-center justify-center text-accent">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-text font-semibold text-sm">Authenticator App</p>
                    <p className="text-text3 text-xs">Use an app to generate verification codes for extra security</p>
                  </div>
                </div>
                <button className="w-full sm:w-auto px-6 py-2 bg-bg2 hover:bg-bg text-text2 rounded-xl font-bold text-sm transition-all border border-border shadow-sm">
                  Enable
                </button>
              </div>
            </div>
          </section>

          {/* Preferences Section */}
          <section ref={preferencesRef} className="bg-bg2 rounded-3xl p-8 border border-border shadow-sm scroll-mt-24">
            <h2 className="text-xl font-display font-bold text-text mb-6">App Preferences & Notifications</h2>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-text2 mb-2">Language</label>
                  <div className="relative">
                    <select className="w-full px-4 py-3 bg-bg2 border border-border rounded-xl text-text focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-light transition-all appearance-none cursor-pointer">
                      <option>English (US)</option>
                      <option>Spanish</option>
                      <option>French</option>
                      <option>Chinese (Simplified)</option>
                      <option>Japanese</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-text3 pointer-events-none w-4 h-4" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text2 mb-2">Timezone</label>
                  <div className="relative">
                    <select className="w-full px-4 py-3 bg-bg2 border border-border rounded-xl text-text focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-light transition-all appearance-none cursor-pointer">
                      <option>Pacific Time (PT)</option>
                      <option>Eastern Time (ET)</option>
                      <option>UTC</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-text3 pointer-events-none w-4 h-4" />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-border">
                <h3 className="text-lg font-display font-bold text-text mb-4">Appearance</h3>
                <div className="flex items-center justify-between p-4 bg-bg rounded-2xl border border-border hover:border-border transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-accent-soft text-accent' : 'bg-orange-500/10 text-orange-500'}`}>
                      {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="text-text font-bold text-sm">Dark Mode</p>
                      <p className="text-text3 text-[11px]">Toggle between light and dark theme</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleThemeToggle}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isDarkMode ? 'bg-accent' : 'bg-bg3'}`}
                  >
                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-bg2 shadow ring-0 transition duration-200 ease-in-out ${isDarkMode ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-border">
                <h3 className="text-lg font-display font-bold text-text mb-4">Notification Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { key: 'email', label: 'Email Notifications', desc: 'Updates and announcements via email', icon: Mail, color: 'cyan' },
                    { key: 'progress', label: 'Weekly Progress Reports', desc: 'Summary of your learning every week', icon: BarChart3, color: 'purple' },
                    { key: 'push', label: 'Push Notifications', desc: 'Real-time alerts on your device', icon: Bell, color: 'orange' },
                    { key: 'community', label: 'Community Updates', desc: 'Discussions and community events', icon: Users, color: 'green' },
                  ].map((notif) => (
                    <div key={notif.key} className="flex items-center justify-between p-4 bg-bg rounded-2xl border border-border hover:border-border transition-all">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${notif.key === 'email' ? 'bg-cyan-500/10 text-cyan-500' : notif.key === 'progress' ? 'bg-accent-soft text-accent' : notif.key === 'push' ? 'bg-orange-500/10 text-orange-500' : 'bg-green-500/10 text-green-500'}`}>
                          <notif.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-text font-bold text-sm">{notif.label}</p>
                          <p className="text-text3 text-[11px]">{notif.desc}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => toggleNotification(notif.key)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${notifications[notif.key] ? (notif.key === 'email' ? 'bg-cyan-500' : notif.key === 'progress' ? 'bg-accent' : notif.key === 'push' ? 'bg-orange-500' : 'bg-green-600') : 'bg-bg3'}`}
                      >
                        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-bg2 shadow ring-0 transition duration-200 ease-in-out ${notifications[notif.key] ? 'translate-x-5' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4">
            <a href="#" className="text-sm text-text2 hover:text-accent transition-colors font-medium flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              Need Help? Contact Support
            </a>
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

        {/* Modal: Update Avatar URL */}
        {isUrlModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-bg2 border border-border w-full max-w-sm rounded-3xl p-8 shadow-2xl transform animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-display font-bold text-text">Update Avatar URL</h3>
                <button 
                  onClick={() => { setIsUrlModalOpen(false); setNewAvatarUrl(''); }}
                  className="text-text3 hover:text-text transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-text3 text-sm mb-6">Enter a public image URL for your profile picture.</p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-text3 uppercase tracking-wider mb-2 ml-1">Image URL</label>
                  <input 
                    type="text" 
                    value={newAvatarUrl}
                    onChange={(e) => setNewAvatarUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/photo..."
                    className="w-full px-4 py-3 bg-bg border border-border rounded-xl text-text focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent-light transition-all"
                    autoFocus
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => { setIsUrlModalOpen(false); setNewAvatarUrl(''); }}
                    className="flex-1 px-6 py-2.5 bg-bg3 hover:bg-border text-text2 rounded-xl font-semibold text-sm transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleUpdateAvatar}
                    disabled={isUpdatingAvatar || !newAvatarUrl.trim()}
                    className="flex-1 px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isUpdatingAvatar ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Updating...</span>
                      </>
                    ) : (
                      <span>Save URL</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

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
