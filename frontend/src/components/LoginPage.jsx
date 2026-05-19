import React, { useState } from 'react';

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <section id="login-section" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50 antialiased selection:bg-neon-purple selection:text-white font-inter">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-purple-200/40 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-cyan-200/40 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute top-[30%] right-[10%] w-[400px] h-[400px] bg-orange-200/30 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-12 py-12 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Side - Branding & Visual */}
          <div id="login-left-panel" className="hidden lg:flex flex-col gap-8 justify-center">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-4">
              <img src="/brand/logo-side.png" alt="Synapse" className="h-12 object-contain" />
            </div>
            <div className="space-y-6">
              <h1 className="font-display font-bold text-5xl lg:text-6xl leading-[1.1] tracking-tight text-gray-900">
                Welcome Back to <br />
                <span className="text-gradient">Smarter Learning</span>
              </h1>
              <p className="text-lg text-gray-600 leading-relaxed max-w-md">
                Continue your journey with AI-powered personalized courses, real-time tutoring, and a vibrant community.
              </p>
            </div>

            {/* Floating Educational Pattern */}
            <div className="relative w-full h-[400px] mt-8">
              <div className="absolute top-[10%] left-[5%] glass-panel p-5 rounded-2xl shadow-lg animate-[bounce_6s_infinite] border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-cyan-100 flex items-center justify-center">
                    <i className="fa-solid fa-graduation-cap text-neon-cyan text-xl"></i>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 font-medium">Active Learners</p>
                    <p className="text-xl font-bold text-gray-900">50,000+</p>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-[15%] right-[10%] glass-panel p-5 rounded-2xl shadow-lg animate-[bounce_5s_infinite_reverse] border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                    <i className="fa-solid fa-trophy text-neon-purple text-xl"></i>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 font-medium">Courses Completed</p>
                    <p className="text-xl font-bold text-gray-900">120k+</p>
                  </div>
                </div>
              </div>

              <div className="absolute top-[50%] left-[30%] glass-panel p-4 rounded-xl shadow-lg blur-[1px] opacity-60 border border-gray-200">
                <i className="fa-solid fa-brain text-neon-orange text-3xl"></i>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div id="login-right-panel" className="w-full max-w-[520px] mx-auto lg:mx-0">
            <div className="glass-panel rounded-[32px] p-8 lg:p-12 shadow-glass border border-gray-200">
              {/* Mobile Logo (visible only on small screens) */}
              <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-neon-purple">
                  <i className="fa-solid fa-brain text-2xl text-white"></i>
                </div>
                <span className="font-display font-bold text-2xl tracking-tight text-gray-900">Synapse</span>
              </div>

              {/* Header */}
              <div className="mb-8">
                <h2 className="font-display text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
                  Login to your account
                </h2>
                <p className="text-gray-600 text-base">Welcome back! Please enter your credentials.</p>
              </div>

              {/* Form */}
              <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                {/* Email Input */}
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-900 mb-2">Email</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <i className="fa-solid fa-envelope"></i>
                    </div>
                    <input
                      type="email"
                      id="email"
                      placeholder="user@email.com"
                      className="w-full bg-white border border-gray-300 rounded-2xl pl-12 pr-4 py-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 transition-all"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-900 mb-2">Password</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <i className="fa-solid fa-lock"></i>
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      placeholder="************"
                      className="w-full bg-white border border-gray-300 rounded-2xl pl-12 pr-12 py-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-neon-purple focus:ring-2 focus:ring-neon-purple/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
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
                      className="w-5 h-5 rounded-lg border-2 border-gray-300 text-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 transition-all cursor-pointer"
                    />
                    <span className="text-sm text-gray-700 font-medium group-hover:text-gray-900 transition-colors">Remember me</span>
                  </label>
                  <a href="#" className="text-sm font-semibold text-neon-cyan hover:text-neon-purple transition-colors">Forgot Password?</a>
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-orange text-white font-bold text-base py-4 rounded-2xl hover:shadow-neon-purple transition-all transform hover:-translate-y-0.5"
                >
                  LOGIN
                </button>

                {/* Divider */}
                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500 font-medium">OR</span>
                  </div>
                </div>

                {/* Social Login Buttons */}
                <div className="space-y-3">
                  <button type="button" className="w-full bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold text-base py-4 rounded-2xl transition-all flex items-center justify-center gap-3 hover:bg-gray-50">
                    <i className="fa-brands fa-google text-xl text-red-500"></i>
                    Continue with Google
                  </button>
                  <button type="button" className="w-full bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold text-base py-4 rounded-2xl transition-all flex items-center justify-center gap-3 hover:bg-gray-50">
                    <i className="fa-brands fa-github text-xl text-gray-900"></i>
                    Continue with GitHub
                  </button>
                </div>

                {/* Footer Link */}
                <div className="text-center pt-6 border-t border-gray-200 mt-8">
                  <p className="text-gray-600 text-base">
                    Don't have an account?
                    <a href="#" className="font-bold text-neon-purple hover:text-neon-cyan transition-colors ml-1">Sign Up</a>
                  </p>
                </div>
              </form>
            </div>

            {/* Trust Indicators */}
            <div className="mt-8 flex items-center justify-center gap-8 text-gray-500 text-sm">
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
