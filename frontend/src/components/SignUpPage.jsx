import React, { useState, useEffect } from 'react';

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [strength, setStrength] = useState({ text: 'Enter password', class: 'bg-gray-300', textClass: 'text-gray-500', width: '0%' });

  useEffect(() => {
    if (password.length === 0) {
      setStrength({ text: 'Enter password', class: 'bg-gray-300', textClass: 'text-gray-500', width: '0%' });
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

  return (
    <section id="signup-section" className="relative min-h-screen flex items-center justify-center py-12 px-4 bg-gradient-to-br from-blue-50 to-purple-50 overflow-hidden font-inter antialiased selection:bg-neon-purple selection:text-white">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-200/30 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-200/30 blur-[120px] rounded-full pointer-events-none"></div>
      
      <div className="w-full max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">
        
        {/* Left Panel */}
        <div id="left-panel" className="hidden lg:flex flex-col justify-center gap-8 px-6">
          <div className="flex items-center gap-3 cursor-pointer group">
            <img src="/brand/logo-side.png" alt="Synapse" className="h-12 object-contain" />
          </div>
          <div>
            <h1 className="font-display font-bold text-5xl lg:text-6xl leading-tight tracking-tight text-gray-900 mb-6">
              Join the Future of <span className="text-gradient">Learning</span>
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed max-w-lg">
              Unlock personalized AI-powered education, connect with a global community, and accelerate your learning journey.
            </p>
          </div>
          <div className="space-y-4 max-w-md">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-100 flex items-center justify-center flex-shrink-0 shadow-sm">
                <i className="fa-solid fa-brain text-neon-cyan text-xl"></i>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">AI-Powered Personalization</h4>
                <p className="text-gray-600 text-sm">Adaptive learning paths tailored to your pace and goals.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0 shadow-sm">
                <i className="fa-solid fa-users text-neon-purple text-xl"></i>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Global Community</h4>
                <p className="text-gray-600 text-sm">Collaborate with 50k+ learners worldwide.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0 shadow-sm">
                <i className="fa-solid fa-trophy text-neon-orange text-xl"></i>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Gamified Progress</h4>
                <p className="text-gray-600 text-sm">Earn XP, unlock achievements, and level up your skills.</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
            <div className="flex -space-x-3">
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="User" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg" alt="User" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg" alt="User" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
              <div className="w-10 h-10 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-700 shadow-sm">+50k</div>
            </div>
            <div className="flex flex-col">
              <div className="flex text-neon-orange text-sm">
                <i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i>
              </div>
              <span className="text-sm text-gray-600 font-medium">Trusted by learners globally</span>
            </div>
          </div>
        </div>

        {/* Sign Up Card */}
        <div id="signup-card" className="w-full max-w-md mx-auto lg:mx-0">
          <div className="glass-panel rounded-[32px] p-8 lg:p-10 border border-gray-200 shadow-glass">
            <div className="text-center mb-8 lg:hidden">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-neon-purple">
                  <i className="fa-solid fa-brain text-2xl text-white"></i>
                </div>
                <span className="font-display font-bold text-2xl tracking-tight text-gray-900">Synapse</span>
              </div>
            </div>
            <div className="mb-8">
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Create Account</h2>
              <p className="text-gray-600">Start your learning journey today</p>
            </div>
            <form id="signup-form" className="space-y-5" onSubmit={(e) => e.preventDefault()}>
              <div id="fullname-field">
                <label htmlFor="fullname" className="block text-sm font-semibold text-gray-900 mb-2">Full Name</label>
                <div className="relative">
                  <input type="text" id="fullname" name="fullname" placeholder="John Doe" required className="w-full px-4 py-3.5 bg-white/80 border border-gray-300 rounded-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 transition-all" />
                </div>
              </div>
              <div id="email-field">
                <label htmlFor="email" className="block text-sm font-semibold text-gray-900 mb-2">Email</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fa-solid fa-envelope"></i>
                  </div>
                  <input type="email" id="email" name="email" placeholder="user@email.com" required className="w-full pl-11 pr-4 py-3.5 bg-white/80 border border-gray-300 rounded-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 transition-all" />
                </div>
              </div>
              <div id="password-field">
                <label htmlFor="password" className="block text-sm font-semibold text-gray-900 mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="••••••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3.5 bg-white/80 border border-gray-300 rounded-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-neon-purple focus:ring-2 focus:ring-neon-purple/20 transition-all pr-12"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                    <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
                <div id="password-strength" className="mt-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-gray-600">Password Strength:</span>
                    <span className={`text-xs font-bold ${strength.textClass}`}>{strength.text}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1 overflow-hidden">
                    <div className={`h-full transition-all duration-300 ${strength.class}`} style={{ width: strength.width }}></div>
                  </div>
                </div>
              </div>
              <div id="confirm-password-field">
                <label htmlFor="confirm-password" className="block text-sm font-semibold text-gray-900 mb-2">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirm-password"
                    name="confirm-password"
                    placeholder="••••••••••••"
                    required
                    className="w-full px-4 py-3.5 bg-white/80 border border-gray-300 rounded-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-neon-purple focus:ring-2 focus:ring-neon-purple/20 transition-all pr-12"
                  />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                    <i className={`fa-solid ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
              </div>
              <div id="terms-checkbox" className="flex items-start gap-3 pt-2">
                <input type="checkbox" id="terms" name="terms" required className="w-5 h-5 mt-0.5 rounded border-gray-300 text-neon-purple focus:ring-neon-purple focus:ring-2 cursor-pointer" />
                <label htmlFor="terms" className="text-sm text-gray-600 cursor-pointer">
                  I agree to the <a href="#" className="text-neon-purple font-semibold hover:text-neon-cyan transition-colors">Terms of Service</a> and <a href="#" className="text-neon-purple font-semibold hover:text-neon-cyan transition-colors">Privacy Policy</a>
                </label>
              </div>
              <button type="submit" id="signup-button" className="w-full py-4 bg-gradient-to-r from-neon-cyan to-neon-purple rounded-xl font-bold text-white text-lg hover:shadow-neon-purple transition-all transform hover:-translate-y-0.5 mt-6">
                SIGN UP
              </button>
            </form>
            <div id="divider" className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500 font-medium">Or continue with</span>
              </div>
            </div>
            <div id="social-buttons" className="grid grid-cols-3 gap-3">
              <button className="py-3 px-4 glass-panel rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all flex items-center justify-center group">
                <i className="fa-brands fa-google text-xl text-gray-600 group-hover:text-red-500 transition-colors"></i>
              </button>
              <button className="py-3 px-4 glass-panel rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all flex items-center justify-center group">
                <i className="fa-brands fa-github text-xl text-gray-600 group-hover:text-gray-900 transition-colors"></i>
              </button>
              <button className="py-3 px-4 glass-panel rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all flex items-center justify-center group">
                <i className="fa-brands fa-discord text-xl text-gray-600 group-hover:text-neon-purple transition-colors"></i>
              </button>
            </div>
            <div id="login-link" className="text-center mt-8">
              <p className="text-gray-600">
                Already have an account?
                <a href="#" className="font-bold text-neon-purple hover:text-neon-cyan transition-colors ml-1">Login</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SignUpPage;
