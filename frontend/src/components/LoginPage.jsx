import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { supabase } from '../lib/supabase';

const LoginPage = ({ onNavigate }) => {
  const { login } = useAuth();
  const { platform_name } = useSettings();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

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
    setIsLoading(true);

    try {
      await login(email, password);
      // AuthContext will set user state, PageWrapper will redirect to UserDashboard
    } catch (err) {
      setError(err.message || 'Failed to log in. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="login-section" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-bg antialiased selection:bg-accent/30 selection:text-accent font-inter transition-colors duration-300">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-accent/10 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-cyan/10 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute top-[30%] right-[10%] w-[400px] h-[400px] bg-orange/10 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-12 py-12 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Side - Branding & Visual */}
          <div id="login-left-panel" className="hidden lg:flex flex-col gap-8 justify-center">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-12 cursor-pointer" onClick={() => onNavigate && onNavigate('Home')}>
              <div className="w-12 h-12 flex items-center justify-center flex-shrink-0"><img src="/brand/logo-purple.png" className="w-full h-full object-contain logo-light-theme" alt={platform_name} /><img src="/brand/logo-white.png" className="w-full h-full object-contain logo-dark-theme" alt={platform_name} /></div><span className="font-display font-bold text-3xl tracking-tight text-text">{platform_name}</span>
            </div>
            <div className="space-y-6">
              <h1 className="font-display font-bold text-5xl lg:text-6xl leading-[1.1] tracking-tight text-text">
                Welcome Back to <br />
                <span className="text-gradient">Smarter Learning</span>
              </h1>
              <p className="text-lg text-text2 leading-relaxed max-w-md">
                Continue your journey with AI-powered personalized courses, real-time tutoring, and a vibrant community.
              </p>
            </div>

            {/* Floating Educational Pattern */}
            <div className="relative w-full h-[400px] mt-8">
              <div className="absolute top-[10%] left-[5%] glass-panel p-5 rounded-2xl shadow-lg animate-[bounce_6s_infinite] border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                    <i className="fa-solid fa-graduation-cap text-neon-cyan text-xl"></i>
                  </div>
                  <div>
                    <p className="text-xs text-text2 font-medium">Active Learners</p>
                    <p className="text-xl font-bold text-text">50,000+</p>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-[15%] right-[10%] glass-panel p-5 rounded-2xl shadow-lg animate-[bounce_5s_infinite_reverse] border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-accent-soft flex items-center justify-center">
                    <i className="fa-solid fa-trophy text-neon-purple text-xl"></i>
                  </div>
                  <div>
                    <p className="text-xs text-text2 font-medium">Courses Completed</p>
                    <p className="text-xl font-bold text-text">120k+</p>
                  </div>
                </div>
              </div>

              <div className="absolute top-[50%] left-[30%] glass-panel p-4 rounded-xl shadow-lg blur-[1px] opacity-60 border border-border">
                <i className="fa-solid fa-brain text-neon-orange text-3xl"></i>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div id="login-right-panel" className="w-full max-w-[520px] mx-auto lg:mx-0">
            <div className="glass-panel rounded-[32px] p-8 lg:p-12 shadow-glass border border-border">
              {/* Mobile Logo (visible only on small screens) */}
              <div className="lg:hidden flex items-center justify-center gap-3 mb-8 cursor-pointer" onClick={() => onNavigate && onNavigate('Home')}>
                <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
                  <img src="/brand/logo-purple.png" className="w-full h-full object-contain logo-light-theme" alt={platform_name} />
                  <img src="/brand/logo-white.png" className="w-full h-full object-contain logo-dark-theme" alt={platform_name} />
                </div>
                <span className="font-display font-bold text-2xl tracking-tight text-text hover:text-neon-cyan transition-colors">{platform_name}</span>
              </div>

              {/* Header */}
              <div className="mb-8">
                <h2 className="font-display text-3xl lg:text-4xl font-bold text-text mb-3">
                  Login to your account
                </h2>
                <p className="text-text2 text-base">Welcome back! Please enter your credentials.</p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-medium flex items-center gap-3">
                  <i className="fa-solid fa-circle-exclamation text-lg"></i>
                  {error}
                </div>
              )}

              {/* Form */}
              <form className="space-y-6" onSubmit={handleSubmit}>
                {/* Email Input */}
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-text mb-2">Email</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text3">
                      <i className="fa-solid fa-envelope"></i>
                    </div>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="user@email.com"
                      required
                      disabled={isLoading}
                      className="w-full bg-bg2 border border-border rounded-2xl pl-12 pr-4 py-4 text-text placeholder:text-text3 focus:outline-none focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 transition-all disabled:opacity-50"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <label htmlFor="password" className="block text-sm font-semibold text-text mb-2">Password</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text3">
                      <i className="fa-solid fa-lock"></i>
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="************"
                      required
                      disabled={isLoading}
                      className="w-full bg-bg2 border border-border rounded-2xl pl-12 pr-12 py-4 text-text placeholder:text-text3 focus:outline-none focus:border-neon-purple focus:ring-2 focus:ring-neon-purple/20 transition-all disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-text3 hover:text-text2 transition-colors"
                    >
                      <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                    </button>
                  </div>
                </div>

                {/* Remember Me & Forgot Password Row */}
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      className="w-5 h-5 rounded-lg border-2 border-border bg-bg2 text-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 transition-all cursor-pointer"
                    />
                    <span className="text-sm text-text2 font-medium group-hover:text-text transition-colors">Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onNavigate?.('ResetPassword')}
                    className="text-sm font-semibold text-neon-cyan hover:text-neon-purple transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-orange text-white font-bold text-base py-4 rounded-2xl hover:shadow-neon-purple transition-all transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Logging in...
                    </>
                  ) : (
                    'LOGIN'
                  )}
                </button>

                {/* Divider */}
                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-bg2 text-text3 font-medium">OR</span>
                  </div>
                </div>

                {/* Social Login Buttons */}
                <div className="space-y-3">
                  <button 
                    type="button" 
                    onClick={handleGoogleLogin}
                    className="w-full bg-bg2 border border-border hover:border-accent text-text2 font-semibold text-base py-4 rounded-2xl transition-all flex items-center justify-center gap-3 hover:bg-bg"
                  >
                    <i className="fa-brands fa-google text-xl text-red-500"></i>
                    Continue with Google
                  </button>
                  <button type="button" onClick={handleGithubLogin} className="w-full bg-bg2 border border-border hover:border-accent text-text2 font-semibold text-base py-4 rounded-2xl transition-all flex items-center justify-center gap-3 hover:bg-bg">
                    <i className="fa-brands fa-github text-xl text-text"></i>
                    Continue with GitHub
                  </button>
                </div>

                {/* Footer Link */}
                <div className="text-center pt-6 border-t border-border mt-8">
                  <p className="text-text2 text-base">
                    Don't have an account?
                    <button
                      type="button"
                      onClick={() => onNavigate?.('Sign Up')}
                      className="font-bold text-neon-purple hover:text-neon-cyan transition-colors ml-1"
                    >
                      Sign Up
                    </button>
                  </p>
                </div>
              </form>
            </div>

            {/* Trust Indicators */}
            <div className="mt-8 flex items-center justify-center gap-8 text-text3 text-sm">
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-shield-halved text-neon-cyan"></i>
                <span>Secure Login</span>
              </div>
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-lock text-neon-purple"></i>
                <span>Encrypted</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
