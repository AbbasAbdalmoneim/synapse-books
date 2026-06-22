import React, { useState } from 'react';
import { Sparkles, Code, Brain, Shield, Database, Smartphone, BookOpen, Video, Terminal, ArrowRight, Check } from 'lucide-react';
import { apiFetch } from '../lib/api';

const OnboardingPage = ({ onComplete, onThemeChange }) => {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    interests: [],
    level: '',
    theme: '',
    notifications: ''
  });

  const interestsOptions = [
    { id: 'ai', label: 'Artificial Intelligence', icon: Brain },
    { id: 'web', label: 'Web Development', icon: Code },
    { id: 'data', label: 'Data Science', icon: Database },
    { id: 'cyber', label: 'Cyber Security', icon: Shield },
    { id: 'mobile', label: 'Mobile Dev', icon: Smartphone },
  ];

  const levelOptions = [
    { id: 'beginner', label: 'Beginner', desc: 'Just starting out' },
    { id: 'intermediate', label: 'Intermediate', desc: 'Have some experience' },
    { id: 'advanced', label: 'Advanced', desc: 'Looking for deep dives' },
  ];

  const themeOptions = [
    { id: 'dark', label: 'Dark Mode', icon: Terminal },
    { id: 'light', label: 'Light Mode', icon: BookOpen },
  ];

  const notificationOptions = [
    { id: 'regular', label: 'Regular (Daily updates)', icon: Sparkles },
    { id: 'sporadic', label: 'Sporadic (Only important)', icon: Shield },
  ];

  const toggleSelection = (field, id) => {
    setFormData(prev => {
      const current = prev[field];
      if (Array.isArray(current)) {
        return {
          ...prev,
          [field]: current.includes(id) 
            ? current.filter(item => item !== id)
            : [...current, id]
        };
      }
      return { ...prev, [field]: id };
    });
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('synapse_token');
      await apiFetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          interests: formData.interests,
          reading_level: formData.level,
          preferences: { 
            theme: formData.theme, 
            notifications: formData.notifications,
            onboarded: true
          }
        })
      });
      onComplete();
    } catch (err) {
      console.error('Failed to save onboarding preferences', err);
      // Even if it fails, let them into the app
      onComplete();
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-3xl font-display font-bold text-text mb-2">What are you interested in?</h2>
      <p className="text-text3 mb-8">Select one or more topics to personalize your experience.</p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {interestsOptions.map((opt) => (
          <button
            key={opt.id}
            onClick={() => toggleSelection('interests', opt.id)}
            className={`p-4 rounded-2xl border-2 flex items-center gap-4 transition-all text-left ${
              formData.interests.includes(opt.id)
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-border bg-bg2 text-text hover:border-accent-light hover:bg-accent-soft/50'
            }`}
          >
            <opt.icon className="w-6 h-6 shrink-0" />
            <span className="font-bold">{opt.label}</span>
            {formData.interests.includes(opt.id) && <Check className="w-5 h-5 ml-auto" />}
          </button>
        ))}
      </div>
      
      <button 
        onClick={() => setStep(2)}
        disabled={formData.interests.length === 0}
        className="w-full py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-2xl font-bold text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:shadow-purple-500/20 transition-all transform hover:-translate-y-0.5"
      >
        Continue <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );

  const renderStep2 = () => (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
      <h2 className="text-3xl font-display font-bold text-text mb-2">What's your experience level?</h2>
      <p className="text-text3 mb-8">This helps us recommend the right material for you.</p>
      
      <div className="flex flex-col gap-4 mb-8">
        {levelOptions.map((opt) => (
          <button
            key={opt.id}
            onClick={() => toggleSelection('level', opt.id)}
            className={`p-6 rounded-2xl border-2 flex flex-col transition-all text-left ${
              formData.level === opt.id
                ? 'border-purple-500 bg-purple-500/10 text-purple-600'
                : 'border-border bg-bg2 text-text hover:border-purple-300 hover:bg-purple-500/5'
            }`}
          >
            <span className="font-bold text-lg">{opt.label}</span>
            <span className="text-sm opacity-80 mt-1">{opt.desc}</span>
          </button>
        ))}
      </div>
      
      <div className="flex gap-4">
        <button 
          onClick={() => setStep(1)}
          className="px-6 py-4 rounded-2xl font-bold border-2 border-border text-text2 hover:text-text hover:border-text transition-colors"
        >
          Back
        </button>
        <button 
          onClick={() => setStep(3)}
          disabled={!formData.level}
          className="flex-1 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl font-bold text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:shadow-pink-500/20 transition-all transform hover:-translate-y-0.5"
        >
          Continue <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
      <h2 className="text-3xl font-display font-bold text-text mb-2">Final Preferences</h2>
      <p className="text-text3 mb-8">Customize your app experience.</p>
      
      <div className="mb-6">
        <h3 className="text-sm font-bold text-text2 uppercase tracking-wider mb-4">Theme</h3>
        <div className="grid grid-cols-2 gap-4">
          {themeOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => {
                setFormData(prev => ({ ...prev, theme: opt.id }));
                if (onThemeChange) onThemeChange(opt.id === 'dark');
              }}
              className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all ${
                formData.theme === opt.id
                  ? 'border-orange-500 bg-orange-500/10 text-orange-600'
                  : 'border-border bg-bg2 text-text hover:border-orange-300 hover:bg-orange-500/5'
              }`}
            >
              <opt.icon className="w-6 h-6 shrink-0" />
              <span className="font-bold">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-sm font-bold text-text2 uppercase tracking-wider mb-4">Notifications</h3>
        <div className="grid grid-cols-1 gap-4">
          {notificationOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setFormData(prev => ({ ...prev, notifications: opt.id }))}
              className={`p-4 rounded-2xl border-2 flex items-center gap-4 transition-all text-left ${
                formData.notifications === opt.id
                  ? 'border-orange-500 bg-orange-500/10 text-orange-600'
                  : 'border-border bg-bg2 text-text hover:border-orange-300 hover:bg-orange-500/5'
              }`}
            >
              <opt.icon className="w-5 h-5 shrink-0" />
              <span className="font-bold">{opt.label}</span>
              {formData.notifications === opt.id && <Check className="w-5 h-5 ml-auto" />}
            </button>
          ))}
        </div>
      </div>
      
      <div className="flex gap-4">
        <button 
          onClick={() => setStep(2)}
          className="px-6 py-4 rounded-2xl font-bold border-2 border-border text-text2 hover:text-text hover:border-text transition-colors"
        >
          Back
        </button>
        <button 
          onClick={handleSubmit}
          disabled={!formData.theme || !formData.notifications || isLoading}
          className="flex-1 py-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl font-bold text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:shadow-orange-500/20 transition-all transform hover:-translate-y-0.5"
        >
          {isLoading ? 'Saving...' : 'Finish Setup'} <Sparkles className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6 relative overflow-hidden font-inter">
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/20 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-xl relative z-10">
        {/* Progress Bar */}
        <div className="flex items-center gap-2 mb-12">
          {[1, 2, 3].map((s) => (
            <div 
              key={s} 
              className={`h-2 flex-1 rounded-full transition-all duration-500 ${
                s <= step ? 'bg-gradient-to-r from-cyan-500 to-purple-600' : 'bg-bg3'
              }`} 
            />
          ))}
        </div>

        {/* Form Container */}
        <div className="bg-bg2/80 backdrop-blur-xl border border-border p-8 rounded-[2rem] shadow-2xl">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
