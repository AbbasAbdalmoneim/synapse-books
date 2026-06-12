import React from 'react';
import { 
  Zap, 
  Mail, 
  ArrowLeft 
} from 'lucide-react';

const ResetPasswordPage = ({ onNavigate }) => {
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

            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              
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
                    className="w-full bg-bg2 border border-border rounded-2xl pl-12 pr-4 py-3.5 text-text placeholder:text-text3 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled
                className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-6 py-4 rounded-2xl font-bold text-base hover:shadow-lg hover:shadow-purple-500/30 transition-all transform hover:-translate-y-0.5 opacity-60 cursor-not-allowed"
              >
                Send Reset Link (Coming Soon)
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
