import React, { useEffect, useState } from 'react';
import { X, Lock, LogIn, UserPlus } from 'lucide-react';

const Toast = ({ message, onLogin, onSignUp, onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!message) { setVisible(false); return; }
    requestAnimationFrame(() => setVisible(true));
    const timer = setTimeout(() => { setVisible(false); setTimeout(onClose, 300); }, 6000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div
      className={`fixed top-4 right-4 z-[100] transition-all duration-300 ${
        visible ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'
      }`}
    >
      <div className="bg-bg2/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl shadow-purple-500/10 p-5 w-80">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent-soft flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4 text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-text text-sm font-medium leading-relaxed">{message}</p>
            <div className="flex gap-2 mt-3">
              <button
                onClick={onLogin}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl text-xs font-bold hover:shadow-lg transition-all cursor-pointer"
              >
                <LogIn className="w-3 h-3" />
                Log In
              </button>
              <button
                onClick={onSignUp}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-bg border border-border text-text2 rounded-xl text-xs font-bold hover:bg-bg3 hover:text-text transition-all cursor-pointer"
              >
                <UserPlus className="w-3 h-3" />
                Sign Up
              </button>
            </div>
          </div>
          <button
            onClick={() => { setVisible(false); setTimeout(onClose, 300); }}
            className="text-text3 hover:text-text transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toast;
