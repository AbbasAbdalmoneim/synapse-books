import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { supabase } from '../lib/supabase';
import { Loader2 } from 'lucide-react';

const SignUpPage = ({ onNavigate }) => {
  const { signup } = useAuth();
  const { platform_name, registration_open } = useSettings();
  const fileInputRef = useRef(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [strength, setStrength] = useState({ text: 'Enter password', class: 'bg-bg3', textClass: 'text-text3', width: '0%' });

  useEffect(() => {
    if (password.length === 0) {
      setStrength({ text: 'Enter password', class: 'bg-bg3', textClass: 'text-text3', width: '0%' });
      return;
    }

    let s = 0;
    if (password.length >= 8) s++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^a-zA-Z0-9]/.test(password)) s++;

    if (s <= 1) {
      setStrength({ text: 'Weak', class: 'bg-neon-orange', textClass: 'text-neon-orange', width: '33%' });
    } else if (s <= 3) {
      setStrength({ text: 'Medium', class: 'bg-yellow-600', textClass: 'text-yellow-600', width: '66%' });
    } else {
      setStrength({ text: 'Strong', class: 'bg-neon-cyan', textClass: 'text-neon-cyan', width: '100%' });
    }
  }, [password]);

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + "/?page=UserDashboard"
      }
    });
  };

  const handleGithubLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: window.location.origin + "/?page=UserDashboard"
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Client-side validation
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (!agreedToTerms) {
      setError('You must agree to the Terms of Service and Privacy Policy.');
      return;
    }

    setIsLoading(true);

    try {
      let finalAvatarUrl = avatarUrl;

      if (avatarFile) {
        const uploadFormData = new FormData();
        uploadFormData.append('image', avatarFile);
        const uploadRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/upload`, {
          method: 'POST',
          body: uploadFormData,
        });
        if (uploadRes.ok) {
          const { url } = await uploadRes.json();
          finalAvatarUrl = url;
        }
      }

      await signup(fullName, username, email, password, finalAvatarUrl);
      sessionStorage.setItem('synapse_just_signed_up', 'true');
      setSuccess('Account created! Check your email to confirm, then log in.');
      // Clear form
      setFullName('');
      setUsername('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setAvatarUrl('');
      setAvatarFile(null);
      setAgreedToTerms(false);
    } catch (err) {
      setError(err.message || 'Failed to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="signup-section" className="relative min-h-screen flex items-center justify-center py-12 px-4 bg-bg overflow-hidden font-inter antialiased selection:bg-accent/30 selection:text-accent transition-colors duration-300">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none"></div>
      
      <div className="w-full max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">
        
        {/* Left Panel */}
        <div id="left-panel" className="hidden lg:flex flex-col justify-center gap-8 px-6">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => onNavigate && onNavigate('Home')}>
            <div className="w-12 h-12 flex items-center justify-center flex-shrink-0"><img src="/brand/logo-purple.png" className="w-full h-full object-contain logo-light-theme" alt={platform_name} /><img src="/brand/logo-white.png" className="w-full h-full object-contain logo-dark-theme" alt={platform_name} /></div><span className="font-display font-bold text-3xl tracking-tight text-text">{platform_name}</span>
          </div>
          <div>
            <h1 className="font-display font-bold text-5xl lg:text-6xl leading-tight tracking-tight text-text mb-6">
              Join the Future of <span className="text-gradient">Learning</span>
            </h1>
            <p className="text-xl text-text2 leading-relaxed max-w-lg">
              Unlock personalized AI-powered education, connect with a global community, and accelerate your learning journey.
            </p>
          </div>
          <div className="space-y-4 max-w-md">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center flex-shrink-0 shadow-sm">
                <i className="fa-solid fa-brain text-neon-cyan text-xl"></i>
              </div>
              <div>
                <h4 className="font-bold text-text mb-1">AI-Powered Personalization</h4>
                <p className="text-text2 text-sm">Adaptive learning paths tailored to your pace and goals.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent-soft flex items-center justify-center flex-shrink-0 shadow-sm">
                <i className="fa-solid fa-users text-neon-purple text-xl"></i>
              </div>
              <div>
                <h4 className="font-bold text-text mb-1">Global Community</h4>
                <p className="text-text2 text-sm">Collaborate with 50k+ learners worldwide.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center flex-shrink-0 shadow-sm">
                <i className="fa-solid fa-trophy text-neon-orange text-xl"></i>
              </div>
              <div>
                <h4 className="font-bold text-text mb-1">Gamified Progress</h4>
                <p className="text-text2 text-sm">Earn XP, unlock achievements, and level up your skills.</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 pt-4 border-t border-border">
            <div className="flex -space-x-3">
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="User" className="w-10 h-10 rounded-full border-2 border-bg shadow-sm" />
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg" alt="User" className="w-10 h-10 rounded-full border-2 border-bg shadow-sm" />
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg" alt="User" className="w-10 h-10 rounded-full border-2 border-bg shadow-sm" />
              <div className="w-10 h-10 rounded-full border-2 border-bg bg-bg3 flex items-center justify-center text-xs font-bold text-text2 shadow-sm">+50k</div>
            </div>
            <div className="flex flex-col">
              <div className="flex text-neon-orange text-sm">
                <i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i>
              </div>
              <span className="text-sm text-text2 font-medium">Trusted by learners globally</span>
            </div>
          </div>
        </div>

        {/* Sign Up Card */}
        <div id="signup-card" className="w-full max-w-md mx-auto lg:mx-0">
          <div className="glass-panel rounded-[32px] p-8 lg:p-10 border border-border shadow-glass">
            <div className="text-center mb-8 lg:hidden">
              <div className="flex items-center justify-center gap-3 mb-6 cursor-pointer" onClick={() => onNavigate && onNavigate('Home')}>
                <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
                  <img src="/brand/logo-purple.png" className="w-full h-full object-contain logo-light-theme" alt={platform_name} />
                  <img src="/brand/logo-white.png" className="w-full h-full object-contain logo-dark-theme" alt={platform_name} />
                </div>
                <span className="font-display font-bold text-2xl tracking-tight text-text hover:text-neon-cyan transition-colors">{platform_name}</span>
              </div>
            </div>
            <div className="mb-8">
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-text mb-2">Create Account</h2>
              <p className="text-text2">Start your learning journey today</p>
            </div>

            {/* Registration Closed */}
            {!registration_open && (
              <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm font-medium flex items-center gap-3">
                <i className="fa-solid fa-lock text-lg"></i>
                Registration is currently closed. Please check back later.
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-medium flex items-center gap-3">
                <i className="fa-solid fa-circle-exclamation text-lg"></i>
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 rounded-2xl bg-green-500/10 border border-green-500/30 text-green-400 text-sm font-medium flex items-center gap-3">
                <i className="fa-solid fa-circle-check text-lg"></i>
                <div>
                  <p>{success}</p>
                  <button
                    onClick={() => onNavigate?.('Login')}
                    className="mt-2 font-bold text-neon-cyan hover:text-neon-purple transition-colors underline"
                  >
                    Go to Login →
                  </button>
                </div>
              </div>
            )}

            <form id="signup-form" className="space-y-5" onSubmit={handleSubmit}>
              <div id="fullname-field">
                <label htmlFor="fullname" className="block text-sm font-semibold text-text mb-2">Full Name</label>
                <div className="relative">
                  <input type="text" id="fullname" name="fullname" placeholder="John Doe" required value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={isLoading} className="w-full px-4 py-3.5 bg-bg2/80 border border-border rounded-xl text-text placeholder:text-text3 focus:outline-none focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 transition-all disabled:opacity-50" />
                </div>
              </div>
              <div id="username-field">
                <label htmlFor="username" className="block text-sm font-semibold text-text mb-2">Username</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text3">
                    <i className="fa-solid fa-at"></i>
                  </div>
                  <input type="text" id="username" name="username" placeholder="johndoe" required value={username} onChange={(e) => setUsername(e.target.value)} disabled={isLoading} className="w-full pl-11 pr-4 py-3.5 bg-bg2/80 border border-border rounded-xl text-text placeholder:text-text3 focus:outline-none focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 transition-all disabled:opacity-50" />
                </div>
              </div>

              <div id="avatar-field">
                <label htmlFor="avatar" className="block text-sm font-semibold text-text mb-2">Profile Image (Optional)</label>
                <div className="relative">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                    disabled={isLoading}
                    className="w-full px-4 py-3 bg-bg2/80 border border-border rounded-xl text-text file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-accent file:text-white file:font-bold file:text-sm hover:file:opacity-90 focus:outline-none focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 transition-all disabled:opacity-50 cursor-pointer"
                  />
                </div>
              </div>
              <div id="email-field">
                <label htmlFor="email" className="block text-sm font-semibold text-text mb-2">Email</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text3">
                    <i className="fa-solid fa-envelope"></i>
                  </div>
                  <input type="email" id="email" name="email" placeholder="user@email.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} className="w-full pl-11 pr-4 py-3.5 bg-bg2/80 border border-border rounded-xl text-text placeholder:text-text3 focus:outline-none focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 transition-all disabled:opacity-50" />
                </div>
              </div>
              <div id="password-field">
                <label htmlFor="password" className="block text-sm font-semibold text-text mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="••••••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    className="w-full px-4 py-3.5 bg-bg2/80 border border-border rounded-xl text-text placeholder:text-text3 focus:outline-none focus:border-neon-purple focus:ring-2 focus:ring-neon-purple/20 transition-all pr-12 disabled:opacity-50"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-text3 hover:text-text2 transition-colors">
                    <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
                <div id="password-strength" className="mt-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-text2">Password Strength:</span>
                    <span className={`text-xs font-bold ${strength.textClass}`}>{strength.text}</span>
                  </div>
                  <div className="w-full bg-bg3 rounded-full h-1 overflow-hidden">
                    <div className={`h-full transition-all duration-300 ${strength.class}`} style={{ width: strength.width }}></div>
                  </div>
                </div>
              </div>
              <div id="confirm-password-field">
                <label htmlFor="confirm-password" className="block text-sm font-semibold text-text mb-2">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirm-password"
                    name="confirm-password"
                    placeholder="••••••••••••"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isLoading}
                    className="w-full px-4 py-3.5 bg-bg2/80 border border-border rounded-xl text-text placeholder:text-text3 focus:outline-none focus:border-neon-purple focus:ring-2 focus:ring-neon-purple/20 transition-all pr-12 disabled:opacity-50"
                  />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-text3 hover:text-text2 transition-colors">
                    <i className={`fa-solid ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
              </div>
              <div id="terms-checkbox" className="flex items-start gap-3 pt-2">
                <input type="checkbox" id="terms" name="terms" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} disabled={isLoading} className="w-5 h-5 mt-0.5 rounded border-border text-neon-purple focus:ring-neon-purple focus:ring-2 cursor-pointer" />
                <label htmlFor="terms" className="text-sm text-text2 cursor-pointer">
                  I agree to the <span className="text-neon-purple font-semibold">Terms of Service</span> and <span className="text-neon-purple font-semibold">Privacy Policy</span>
                </label>
              </div>
              <button
                type="submit"
                id="signup-button"
                disabled={isLoading}
                className="w-full py-4 bg-gradient-to-r from-neon-cyan to-neon-purple rounded-xl font-bold text-white text-lg hover:shadow-neon-purple transition-all transform hover:-translate-y-0.5 mt-6 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating account...
                  </>
                ) : (
                  'SIGN UP'
                )}
              </button>
            </form>
            <div id="divider" className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-bg2 text-text3 font-medium">Or continue with</span>
              </div>
            </div>
            <div id="social-buttons" className="grid grid-cols-2 gap-3">
              <button 
                type="button" 
                onClick={handleGoogleLogin}
                className="py-3 px-4 glass-panel rounded-xl border border-border hover:border-accent hover:shadow-md transition-all flex items-center justify-center group"
              >
                <i className="fa-brands fa-google text-xl text-text2 group-hover:text-red-500 transition-colors"></i>
              </button>
              <button type="button" onClick={handleGithubLogin} className="py-3 px-4 glass-panel rounded-xl border border-border hover:border-accent hover:shadow-md transition-all flex items-center justify-center group">
                <i className="fa-brands fa-github text-xl text-text2 group-hover:text-text transition-colors"></i>
              </button>
            </div>
            <div id="login-link" className="text-center mt-8">
              <p className="text-text2">
                Already have an account?
                <button
                  type="button"
                  onClick={() => onNavigate?.('Login')}
                  className="font-bold text-neon-purple hover:text-neon-cyan transition-colors ml-1"
                >
                  Login
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SignUpPage;
