import React, { useState } from 'react';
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
  Monitor
} from 'lucide-react';

const AccountSettingsPage = () => {
  const [activeTab, setActiveTab] = useState('Profile');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const tabs = ['Profile', 'Security', 'Notifications', 'Preferences'];

  const [notifications, setNotifications] = useState({
    email: true,
    progress: true,
    push: false,
    community: true
  });

  const toggleNotification = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-inter antialiased selection:bg-purple-100 selection:text-purple-900">
      
      {/* Left Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex-shrink-0 fixed h-full z-40 hidden lg:flex flex-col">
        <div className="p-6 flex-1">
          <div className="flex items-center gap-2 mb-12 cursor-pointer group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="font-syne font-bold text-xl tracking-tight text-gray-900">Synapse</span>
          </div>
          
          <nav className="space-y-2">
            {[
              { name: 'Dashboard', icon: Home },
              { name: 'My Courses', icon: BookOpen },
              { name: 'Progress', icon: BarChart3 },
              { name: 'Community', icon: Users },
              { name: 'Achievements', icon: Trophy },
            ].map((item) => (
              <a 
                key={item.name}
                href="#" 
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-all group"
              >
                <item.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium text-sm">{item.name}</span>
              </a>
            ))}
            
            <div className="pt-4 border-t border-gray-100 mt-4">
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-50 to-cyan-50 text-purple-700 border border-purple-100 shadow-sm transition-all font-semibold text-sm">
                <Settings className="w-5 h-5" />
                <span>Settings</span>
              </a>
            </div>
          </nav>
        </div>

        <div className="p-6 border-t border-gray-100 bg-white">
          <div className="flex items-center gap-3">
            <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="User" className="w-10 h-10 rounded-full shadow-sm" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-900">Sarah Chen</p>
              <p className="text-xs text-gray-500">Pro Member</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-xl border-b border-gray-200 sticky top-0 z-30">
          <div className="px-8 py-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-syne font-bold text-gray-900 leading-tight">Account Settings</h1>
              <p className="text-gray-500 text-sm mt-1">Manage your profile and preferences</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-gray-600 transition-all relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </button>
              <button className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-gray-600 transition-all">
                <Search className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Settings Navigation Tabs */}
          <div className="px-8 border-t border-gray-100">
            <div className="flex gap-8 overflow-x-auto no-scrollbar">
              {tabs.map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-2 py-4 text-sm font-semibold transition-all whitespace-nowrap border-b-2 ${activeTab === tab ? 'text-purple-700 border-purple-700' : 'text-gray-500 border-transparent hover:text-gray-900 hover:border-gray-300'}`}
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
          <section className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm">
            <h2 className="text-xl font-syne font-bold text-gray-900 mb-6">Profile Information</h2>
            
            {/* Avatar Section */}
            <div className="flex flex-col sm:flex-row items-start gap-6 mb-8 pb-8 border-b border-gray-100">
              <div className="relative group">
                <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="Profile" className="w-24 h-24 rounded-full shadow-md object-cover" />
                <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white shadow-lg hover:shadow-purple-500/30 transition-all transform group-hover:scale-110">
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1">
                <p className="text-gray-900 font-semibold mb-2">Profile Photo</p>
                <p className="text-gray-500 text-sm mb-4">Upload a new photo or remove the current one. Recommended: 400x400px.</p>
                <div className="flex gap-3">
                  <button className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all">
                    Upload new photo
                  </button>
                  <button className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-gray-700 rounded-xl font-medium text-sm transition-all">
                    Remove
                  </button>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { label: 'Full Name', value: 'Sarah Chen', type: 'text' },
                { label: 'Email Address', value: 'sarah.chen@synapse.ai', type: 'email' },
                { label: 'Username', value: '@sarahchen', type: 'text' },
                { label: 'Phone Number', value: '+1 (555) 123-4567', type: 'tel' },
              ].map((field) => (
                <div key={field.label}>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{field.label}</label>
                  <input 
                    type={field.type} 
                    defaultValue={field.value}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 transition-all"
                  />
                </div>
              ))}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-900 mb-2">Bio</label>
                <textarea 
                  rows="4" 
                  defaultValue="Passionate about AI and machine learning. Currently exploring deep learning and neural networks. Always excited to learn and share knowledge!"
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 transition-all resize-none leading-relaxed"
                />
              </div>
            </div>
          </section>

          {/* Security Section */}
          <section className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-syne font-bold text-gray-900">Security & Password</h2>
              <span className="px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-xs font-bold border border-green-100 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Secure
              </span>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Current Password</label>
                <div className="relative">
                  <input 
                    type={showCurrentPassword ? 'text' : 'password'}
                    placeholder="Enter current password"
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 transition-all pr-12"
                  />
                  <button 
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                  <div className="relative">
                    <input 
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder="Enter new password"
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 transition-all pr-12"
                    />
                    <button 
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm New Password</label>
                  <div className="relative">
                    <input 
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm new password"
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 transition-all pr-12"
                    />
                    <button 
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-2">
                <a href="#" className="text-sm text-purple-600 hover:text-cyan-600 transition-colors font-medium underline underline-offset-4">Forgot Password?</a>
                <button className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-gray-700 rounded-xl font-semibold text-sm transition-all border border-gray-200">
                  Update Password
                </button>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-gray-100">
              <h3 className="text-lg font-syne font-bold text-gray-900 mb-4">Two-Factor Authentication</h3>
              <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-slate-50 rounded-2xl border border-gray-200 gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-700">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-gray-900 font-semibold text-sm">Authenticator App</p>
                    <p className="text-gray-500 text-xs">Use an app to generate verification codes for extra security</p>
                  </div>
                </div>
                <button className="w-full sm:w-auto px-6 py-2 bg-white hover:bg-slate-50 text-gray-700 rounded-xl font-bold text-sm transition-all border border-gray-200 shadow-sm">
                  Enable
                </button>
              </div>
            </div>
          </section>

          {/* Preferences Section */}
          <section className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm">
            <h2 className="text-xl font-syne font-bold text-gray-900 mb-6">App Preferences & Notifications</h2>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Language</label>
                  <div className="relative">
                    <select className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 transition-all appearance-none cursor-pointer">
                      <option>English (US)</option>
                      <option>Spanish</option>
                      <option>French</option>
                      <option>Chinese (Simplified)</option>
                      <option>Japanese</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none w-4 h-4" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Timezone</label>
                  <div className="relative">
                    <select className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 transition-all appearance-none cursor-pointer">
                      <option>Pacific Time (PT)</option>
                      <option>Eastern Time (ET)</option>
                      <option>UTC</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none w-4 h-4" />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100">
                <h3 className="text-lg font-syne font-bold text-gray-900 mb-4">Notification Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { key: 'email', label: 'Email Notifications', desc: 'Updates and announcements via email', icon: Mail, color: 'cyan' },
                    { key: 'progress', label: 'Weekly Progress Reports', desc: 'Summary of your learning every week', icon: BarChart3, color: 'purple' },
                    { key: 'push', label: 'Push Notifications', desc: 'Real-time alerts on your device', icon: Bell, color: 'orange' },
                    { key: 'community', label: 'Community Updates', desc: 'Discussions and community events', icon: Users, color: 'green' },
                  ].map((notif) => (
                    <div key={notif.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-gray-200 hover:border-gray-300 transition-all">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${notif.key === 'email' ? 'bg-cyan-100 text-cyan-600' : notif.key === 'progress' ? 'bg-purple-100 text-purple-600' : notif.key === 'push' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                          <notif.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-gray-900 font-bold text-sm">{notif.label}</p>
                          <p className="text-gray-500 text-[11px]">{notif.desc}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => toggleNotification(notif.key)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${notifications[notif.key] ? (notif.key === 'email' ? 'bg-cyan-500' : notif.key === 'progress' ? 'bg-purple-600' : notif.key === 'push' ? 'bg-orange-500' : 'bg-green-600') : 'bg-slate-200'}`}
                      >
                        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${notifications[notif.key] ? 'translate-x-5' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4">
            <a href="#" className="text-sm text-gray-600 hover:text-purple-700 transition-colors font-medium flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              Need Help? Contact Support
            </a>
            <div className="flex gap-3 w-full sm:w-auto">
              <button className="flex-1 sm:flex-none px-8 py-3 bg-slate-100 hover:bg-slate-200 text-gray-700 rounded-xl font-bold text-sm transition-all border border-gray-200">
                Cancel
              </button>
              <button className="flex-1 sm:flex-none px-10 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-bold text-sm hover:shadow-lg shadow-purple-500/20 transition-all transform hover:-translate-y-0.5">
                Save Changes
              </button>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default AccountSettingsPage;
