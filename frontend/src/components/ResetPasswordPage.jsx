import React, { useState } from 'react';
import { 
  Zap, 
  Mail, 
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

const ResetPasswordPage = ({ onNavigate }) => {
  const { isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setMessage('');
    try {
      const res = await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus('success');
        setMessage(data.message || 'Check your email for the reset link.');
      } else {
        setStatus('error');
        setMessage(data.error || 'Failed to send reset link. Try again.');
      }
    } catch {
      setStatus('error');
      setMessage('Network error. Please try again later.');
    }
  };

  if (isAuthenticated) {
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

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-bg overflow-hidden font-inter antialiased selection:bg-accent/30 selection:text-accent transition-colors duration-300">
      
      {/* Background Decorative Elements */}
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
              <span className="font-display font-bold text-3xl tracking-tight text-text mb-2">Synapse</span>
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
