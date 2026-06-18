import React, { useState, useEffect } from 'react';
import {
  Zap,
  Mail,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { apiFetch } from '../lib/api';

function parseHash() {
  const hash = window.location.hash.replace(/^#/, '');
  const params = new URLSearchParams(hash);
  return {
    access_token: params.get('access_token'),
    refresh_token: params.get('refresh_token'),
    type: params.get('type'),
  };
}

const ResetPasswordPage = ({ onNavigate }) => {
  const { isAuthenticated } = useAuth();
  const { platform_name } = useSettings();

  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetStatus, setResetStatus] = useState('idle');

  // Detect recovery token in URL hash on mount
  const [recoveryInfo, setRecoveryInfo] = useState(null);
  useEffect(() => {
    const info = parseHash();
    if (info.type === 'recovery' && info.access_token) {
      setRecoveryInfo(info);
      // Clean the hash from the URL
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setMessage('');
    try {
      const res = await apiFetch('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      let data;
      try { data = await res.json(); } catch { data = {}; }
      if (res.ok) {
        setStatus('success');
        setMessage(data.message || 'Check your email for the reset link.');
      } else {
        setStatus('error');
        setMessage(data.error || `Server error (${res.status}). Please try again.`);
      }
    } catch (err) {
      setStatus('error');
      setMessage(err?.message || 'Network error. Please try again later.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setResetStatus('error');
      setMessage('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetStatus('error');
      setMessage('Passwords do not match.');
      return;
    }
    setResetStatus('loading');
    setMessage('');
    try {
      const res = await apiFetch('/api/auth/reset-password-confirm', {
        method: 'POST',
        body: JSON.stringify({ access_token: recoveryInfo.access_token, refresh_token: recoveryInfo.refresh_token, password: newPassword }),
      });
      let data;
      try { data = await res.json(); } catch { data = {}; }
      if (res.ok) {
        setResetStatus('success');
        setMessage(data.message || 'Password reset successfully!');
      } else {
        setResetStatus('error');
        setMessage(data.error || `Server error (${res.status}). Please try again.`);
      }
    } catch (err) {
      setResetStatus('error');
      setMessage(err?.message || 'Network error. Please try again later.');
    }
  };

  if (isAuthenticated && !recoveryInfo) {
    return (
      <div className="relative min-h-screen flex items-center justify-center bg-bg overflow-hidden font-inter antialiased selection:bg-accent/30 selection:text-accent transition-colors duration-300">
        <div className="bg-bg2/85 backdrop-blur-xl rounded-[32px] p-10 lg:p-12 border border-border shadow-xl shadow-purple-500/10 max-w-md w-full mx-6 text-center">
          <CheckCircle2 className="w-12 h-12 text-green mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold text-text mb-2">You're Already Logged In</h2>
          <p className="text-text2 mb-6">You can change your password from your account settings.</p>
          <button onClick={() => onNavigate?.('Settings')} className="bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-6 py-3 rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all">
            Go to Settings
          </button>
        </div>
      </div>
    );
  }

  // Recovery flow — show new password form
  if (recoveryInfo) {
    return (
      <div className="relative min-h-screen flex items-center justify-center bg-bg overflow-hidden font-inter antialiased selection:bg-accent/30 selection:text-accent transition-colors duration-300">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 w-full relative z-10 flex items-center justify-center">
          <div className="w-full max-w-md">
            <div className="bg-bg2/85 backdrop-blur-xl rounded-[32px] p-10 lg:p-12 border border-border shadow-xl shadow-purple-500/10">
              <div className="flex flex-col items-center mb-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30 mb-5">
                  <Zap className="w-8 h-8 text-white fill-white" />
                </div>
                <span className="font-display font-bold text-3xl tracking-tight text-text mb-2">{platform_name}</span>
              </div>

              <div className="text-center mb-8">
                <h1 className="font-display text-3xl lg:text-4xl font-bold text-text mb-3">Set New Password</h1>
                <p className="text-text2 text-base leading-relaxed">Enter your new password below.</p>
              </div>

              {resetStatus === 'success' ? (
                <div className="text-center">
                  <div className="mb-6 p-4 bg-green/10 border border-green/30 rounded-2xl flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green shrink-0 mt-0.5" />
                    <p className="text-green text-sm font-medium">{message}</p>
                  </div>
                  <button
                    onClick={() => onNavigate?.('Login')}
                    className="bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-6 py-3 rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all"
                  >
                    Go to Login
                  </button>
                </div>
              ) : (
                <form className="space-y-6" onSubmit={handleResetPassword}>
                  {resetStatus === 'error' && message && (
                    <div className="p-4 bg-red/10 border border-red/30 rounded-2xl flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red shrink-0 mt-0.5" />
                      <p className="text-red text-sm font-medium">{message}</p>
                    </div>
                  )}

                  <div>
                    <label htmlFor="new-password" className="block text-sm font-semibold text-text2 mb-2">New Password</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="w-5 h-5 text-text3" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="new-password"
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        className="w-full bg-bg2 border border-border rounded-2xl pl-12 pr-12 py-3.5 text-text placeholder:text-text3 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        required
                        disabled={resetStatus === 'loading'}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-text3 hover:text-text transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirm-password" className="block text-sm font-semibold text-text2 mb-2">Confirm Password</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="w-5 h-5 text-text3" />
                      </div>
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        id="confirm-password"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        className="w-full bg-bg2 border border-border rounded-2xl pl-12 pr-12 py-3.5 text-text placeholder:text-text3 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        required
                        disabled={resetStatus === 'loading'}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-text3 hover:text-text transition-colors"
                      >
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={resetStatus === 'loading'}
                    className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-6 py-4 rounded-2xl font-bold text-base hover:shadow-lg hover:shadow-purple-500/30 transition-all transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {resetStatus === 'loading' ? (
                      <span className="flex items-center justify-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Resetting...</span>
                    ) : (
                      'Reset Password'
                    )}
                  </button>
                </form>
              )}

              <div className="mt-8 pt-6 border-t border-border">
                <button
                  onClick={() => onNavigate?.('Login')}
                  className="flex items-center justify-center gap-2 text-text2 hover:text-cyan-600 transition-colors font-medium text-sm group w-full"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                  <span>Back to Login</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default flow — email input
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-bg overflow-hidden font-inter antialiased selection:bg-accent/30 selection:text-accent transition-colors duration-300">

      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] bg-orange-500/10 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 w-full relative z-10 flex items-center justify-center">
        <div className="w-full max-w-md">

          <div className="bg-bg2/85 backdrop-blur-xl rounded-[32px] p-10 lg:p-12 border border-border shadow-xl shadow-purple-500/10">

            <div className="flex flex-col items-center mb-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30 mb-5">
                <Zap className="w-8 h-8 text-white fill-white" />
              </div>
              <span className="font-display font-bold text-3xl tracking-tight text-text mb-2">{platform_name}</span>
            </div>

            <div className="text-center mb-8">
              <h1 className="font-display text-3xl lg:text-4xl font-bold text-text mb-3">Reset Password</h1>
              <p className="text-text2 text-base leading-relaxed">Enter your email address and we will send you a link to reset your password</p>
            </div>

            {status === 'success' && (
              <div className="mb-6 p-4 bg-green/10 border border-green/30 rounded-2xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green shrink-0 mt-0.5" />
                <p className="text-green text-sm font-medium">{message}</p>
              </div>
            )}

            {status === 'error' && (
              <div className="mb-6 p-4 bg-red/10 border border-red/30 rounded-2xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red shrink-0 mt-0.5" />
                <p className="text-red text-sm font-medium">{message}</p>
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-text2 mb-2">Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="w-5 h-5 text-text3" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="user@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-bg2 border border-border rounded-2xl pl-12 pr-4 py-3.5 text-text placeholder:text-text3 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    required
                    disabled={status === 'loading' || status === 'success'}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={status === 'loading' || status === 'success'}
                className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-6 py-4 rounded-2xl font-bold text-base hover:shadow-lg hover:shadow-purple-500/30 transition-all transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
              >
                {status === 'loading' ? (
                  <span className="flex items-center justify-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Sending...</span>
                ) : status === 'success' ? (
                  'Link Sent'
                ) : (
                  'Send Reset Link'
                )}
              </button>

            </form>

            <div className="mt-8 pt-6 border-t border-border">
              <button
                onClick={() => onNavigate?.('Login')}
                className="flex items-center justify-center gap-2 text-text2 hover:text-cyan-600 transition-colors font-medium text-sm group w-full"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span>Back to Login</span>
              </button>
            </div>

          </div>

          <div className="mt-8 text-center">
            <p className="text-text3 text-sm">
              Don't have an account?{' '}
              <button
                onClick={() => onNavigate?.('Sign Up')}
                className="text-purple-600 hover:text-cyan-600 font-semibold transition-colors"
              >
                Sign Up
              </button>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;