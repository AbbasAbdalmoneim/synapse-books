import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { apiFetch } from '../lib/api';
import {
  Send, 
  Mail, 
  MessageSquare, 
  Phone, 
  Camera, 
  X, 
  Menu,
  Disc, 
  Play,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Plus,
  Minus,
  Globe,
  LifeBuoy,
  Zap,
  Home,
  Layout,
  Library,
  Users,
  MapPin,
  ArrowRight,
  Loader2,
  TrendingUp
} from 'lucide-react';

const ContactPage = ({ onNavigate }) => {
  const { isAuthenticated } = useAuth();
  const { platform_name, support_email } = useSettings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setFeedback('');
    try {
      const res = await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, message }),
      });
      if (res.ok) {
        setStatus('success');
        setFeedback('Thanks for reaching out! We\'ll get back to you within 24 hours.');
        setName(''); setEmail(''); setMessage('');
      } else {
        const data = await res.json();
        setStatus('error');
        setFeedback(data.error || 'Failed to send message. Please try again.');
      }
    } catch {
      setStatus('error');
      setFeedback('Network error. Please try again later.');
    }
  };

  const navItems = [
    { name: 'Home', isScroll: false, target: 'Home' },
    { name: 'Library', isScroll: false, target: 'Library' },
    { name: 'Learning Paths', isScroll: false, target: 'Learning Paths' },
    { name: 'Community', isScroll: false, target: 'Community' },
    { name: 'Contact', isScroll: false, target: 'Contact' },
  ];

  return (
    <div className="min-h-screen bg-bg text-text font-inter selection:bg-accent/30 transition-colors duration-300">
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(124,109,250,0.15); }
          50% { box-shadow: 0 0 45px rgba(124,109,250,0.3); }
        }
        @keyframes gradient-shift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes orbit {
          0% { transform: rotate(0deg) translateX(35px) rotate(0deg); }
          100% { transform: rotate(360deg) translateX(35px) rotate(-360deg); }
        }
        @keyframes orbit-reverse {
          0% { transform: rotate(360deg) translateX(25px) rotate(-360deg); }
          100% { transform: rotate(0deg) translateX(25px) rotate(0deg); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .animate-float { animation: float 5s ease-in-out infinite; will-change: transform; }
        .animate-pulse-glow { animation: pulse-glow 3s ease-in-out infinite; }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient-shift 8s ease infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-float, .animate-pulse-glow, .animate-gradient { animation: none; }
        }
      `}</style>
      {/* --- NAVBAR --- */}
      {!isAuthenticated && (
        <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-4 md:px-8 h-16 bg-bg/80 backdrop-blur-xl border-b border-border">
          
          <button className="flex items-center gap-2 shrink-0" onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Home'); }}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm shrink-0">
              <i className="fa-solid fa-brain text-white text-sm"></i>
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
          </button>
          <div className="flex items-center gap-2">
          <div className="hidden lg:flex items-center gap-10">
            {navItems.map((item) => {
              const isActive = false;
              return (
                <button
                  key={item.name}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate && onNavigate(item.target);
                  }}
                  className={`text-sm font-bold uppercase tracking-widest transition-all duration-300 relative pb-1 ${
                    isActive ? 'text-text' : 'text-text2 hover:text-text'
                  } after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-accent after:origin-left after:transition-transform after:duration-300 ${
                    isActive ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-4">
            <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Login'); }} className="text-text2 hover:text-text text-sm font-bold px-4 py-2 uppercase tracking-widest transition-colors">
              Login
            </button>
            <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Sign Up'); }} className="bg-text text-bg text-sm font-extrabold px-6 py-2.5 rounded-full shadow-glow2 hover:scale-105 transition-transform duration-200 tracking-wide overflow-hidden group relative">
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer opacity-0 group-hover:opacity-100" />
              <span className="relative z-10">Sign Up</span>
            </button>
          </div>

          <button className="lg:hidden p-2 text-text hover:bg-bg2 rounded-lg transition-colors" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </nav>
      )}

      {isMenuOpen && (
        <div className="fixed inset-0 z-[99] lg:hidden bg-bg/95 backdrop-blur-xl flex flex-col items-center justify-center space-y-8">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={(e) => {
                e.preventDefault();
                setIsMenuOpen(false);
                onNavigate && onNavigate(item.target);
              }}
              className="text-2xl font-display font-bold uppercase tracking-widest transition-colors relative pb-1 text-text hover:text-accent"
            >
              {item.name}
            </button>
          ))}
          <div className="flex flex-col w-full px-8 gap-4 pt-8 border-t border-border mt-8">
            <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Login'); setIsMenuOpen(false); }} className="w-full py-4 rounded-2xl border border-border text-text font-bold uppercase tracking-widest">Login</button>
            <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Sign Up'); setIsMenuOpen(false); }} className="w-full py-4 rounded-2xl bg-accent text-white font-bold uppercase tracking-widest shadow-glow">Sign Up</button>
          </div>
        </div>
      )}

      <main>
        {/* Hero Section */}
        <section className="relative px-6 pt-16 pb-24 overflow-hidden">
          {/* Background Glows */}
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-accent/10 rounded-full blur-[120px] -z-10" />
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-pink-500/5 rounded-full blur-[120px] -z-10" />
          
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-start">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                We're here to help
              </div>
              
              <h1 className="text-6xl md:text-7xl font-bold font-display leading-tight text-text">
                Got a <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-pink-500">glitch?</span><br />
                Or just wanna<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-purple-600">say hi?</span>
              </h1>

              <div className="flex flex-wrap gap-8 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-600">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-text">Fast Response</p>
                    <p className="text-text3 text-xs">Usually within 24 hours</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                    <LifeBuoy className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-text">24/7 Support</p>
                    <p className="text-text3 text-xs">Always here for you</p>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className="bg-bg2/50 backdrop-blur-xl border border-border p-8 rounded-3xl shadow-xl shadow-accent/5">
                {status === 'success' && (
                  <div className="mb-6 p-4 bg-green/10 border border-green/30 rounded-2xl flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green shrink-0 mt-0.5" />
                    <p className="text-green text-sm font-medium">{feedback}</p>
                  </div>
                )}
                {status === 'error' && (
                  <div className="mb-6 p-4 bg-red/10 border border-red/30 rounded-2xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red shrink-0 mt-0.5" />
                    <p className="text-red text-sm font-medium">{feedback}</p>
                  </div>
                )}
                <form className="space-y-6" onSubmit={handleSubmit}>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text2 ml-1">Your Name</label>
                    <input 
                      type="text" 
                      placeholder="What should we call you?"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full bg-bg border border-border rounded-2xl px-5 py-4 focus:outline-none focus:border-accent/50 transition-colors placeholder:text-text3 text-text"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text2 ml-1">Email Address</label>
                    <input 
                      type="email" 
                      placeholder="Where do we send the good stuff?"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full bg-bg border border-border rounded-2xl px-5 py-4 focus:outline-none focus:border-accent/50 transition-colors placeholder:text-text3 text-text"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text2 ml-1">Your Message</label>
                    <textarea 
                      placeholder="Tell us what's on your mind..."
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      className="w-full bg-bg border border-border rounded-2xl px-5 py-4 focus:outline-none focus:border-accent/50 transition-colors placeholder:text-text3 resize-none text-text"
                    />
                  </div>
                  <button type="submit" disabled={status === 'loading'} className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 hover:shadow-lg hover:shadow-accent/20 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all group disabled:opacity-60 disabled:cursor-not-allowed">
                    {status === 'loading' ? (
                      <><Loader2 className="w-5 h-5 animate-spin" /> Sending...</>
                    ) : (
                      <>Launch Message <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /></>
                    )}
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:pt-20 space-y-12">
              {/* Illustration Placeholder / Image */}
              <div className="relative aspect-square max-w-md mx-auto">
                {/* Background ambient glow */}
                <div className="absolute inset-0 bg-gradient-to-tr from-accent/20 to-pink/10 rounded-full blur-3xl animate-gradient" />
                
                {/* Pink glow specifically behind the performance badge */}
                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-pink-500/20 rounded-full blur-[80px]" />

                {/* Orbit decoration rings — matching HomePage hero */}
                <div className="absolute w-[72px] h-[72px] rounded-full border border-accent/20 top-10 right-8 z-0" style={{ animation: 'orbit 10s linear infinite' }}>
                  <div className="w-2.5 h-2.5 rounded-full bg-accent/40 absolute -top-1 left-1/2 -translate-x-1/2" />
                </div>
                <div className="absolute w-[100px] h-[100px] rounded-full border border-pink/10 bottom-16 left-4 z-0" style={{ animation: 'orbit-reverse 14s linear infinite' }}>
                  <div className="w-2 h-2 rounded-full bg-pink/40 absolute -top-1 left-1/2 -translate-x-1/2" />
                </div>

                {/* Central CTA Card — matching HomePage hero glass card */}
                <div className="relative z-10 w-full h-full rounded-[32px] md:rounded-[48px] overflow-hidden border border-border bg-gradient-to-br from-accent/20 to-pink/10 backdrop-blur-3xl flex items-center justify-center shadow-[0_0_80px_rgba(124,109,250,0.1)]">
                  <div className="absolute inset-0 bg-gradient-to-tr from-accent/10 to-transparent" />
                  <div className="relative z-10 text-center p-8">
                    <div className="w-24 h-24 bg-accent rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_50px_rgba(124,109,250,0.4)] animate-float">
                      <Zap className="w-12 h-12 text-white" />
                    </div>
                    <p className="text-xl font-display font-bold text-text">Innovation at your fingertips</p>
                    <p className="text-text3 mt-2">Join 12.4k users today</p>
                  </div>
                </div>
                
                {/* Messages Badge — matching HomePage floating stat card */}
                <div id="unblurred-messages-badge" className="absolute -top-4 -right-4 z-20 bg-card/90 backdrop-blur-2xl border border-border rounded-2xl md:rounded-[28px] p-3 md:p-5 shadow-[0_15px_40px_rgba(0,0,0,0.15)] animate-float">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl md:rounded-2xl bg-cyan/20 flex items-center justify-center text-cyan shadow-inner shrink-0">
                      <Send className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-text3">Messages Sent</p>
                      <p className="text-lg font-bold text-text">12.4k</p>
                    </div>
                  </div>
                </div>

                {/* Performance Badge — matching HomePage floating stat card */}
                <div id="clear-performance-badge" className="absolute -bottom-4 -left-4 z-20 bg-card/90 backdrop-blur-2xl border border-border rounded-2xl md:rounded-[28px] p-3 md:p-5 shadow-[0_15px_40px_rgba(0,0,0,0.15)]" style={{ animation: 'float 7s ease-in-out 1.5s infinite', willChange: 'transform' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl md:rounded-2xl bg-pink/20 flex items-center justify-center text-pink shadow-inner shrink-0">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-text3">Performance</p>
                      <p className="text-lg font-bold text-text">+18%</p>
                      <p className="text-[10px] text-text3 -mt-1">Performance Boost</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Follow Us */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold font-display text-center lg:text-left text-text">Follow Us</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { icon: Camera, label: 'Instagram', handle: '@Synapse_HQ', color: 'pink-500' },
                    { icon: X, label: 'X (Twitter)', handle: '@Synapse_HQ', color: 'cyan-600' },
                    { icon: Disc, label: 'Discord', handle: '@Synapse_HQ', color: 'accent' },
                    { icon: Play, label: 'TikTok', handle: '@Synapse_HQ', color: 'orange-500' },
                  ].map((social, i) => (
                    <a key={i} href="#" className="bg-bg2/40 border border-border p-4 rounded-2xl hover:border-accent transition-all group text-center">
                      <div className={`w-10 h-10 mx-auto mb-3 rounded-xl bg-accent-soft flex items-center justify-center text-accent group-hover:scale-110 transition-transform`}>
                        <social.icon className="w-5 h-5" />
                      </div>
                      <p className="text-[10px] text-text3 font-bold uppercase tracking-widest">{social.label}</p>
                      <p className="text-xs font-medium mt-1 text-text2">{social.handle}</p>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Other Ways to Connect */}
        <section className="py-24 px-6 bg-bg2/30">
          <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-4 mb-16">
              <p className="text-orange-500 text-xs font-bold uppercase tracking-[0.2em]">Other ways to connect</p>
              <h2 className="text-4xl md:text-5xl font-bold font-display text-text">We're Always Listening</h2>
              <p className="text-text3 max-w-2xl mx-auto">Choose the channel that works best for you. We're available across multiple platforms.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                { 
                  icon: Mail, 
                  title: 'Email Us', 
                  desc: 'For detailed inquiries and support requests', 
                  action: support_email || 'hello@synapse.ai',
                  color: 'cyan'
                },
                { 
                  icon: Disc, 
                  title: 'Join Discord', 
                  desc: 'Real-time chat with our community and team', 
                  action: 'discord.gg/synapse',
                  color: 'accent'
                },
                { 
                  icon: Phone, 
                  title: 'Call Us', 
                  desc: 'Speak directly with our support team', 
                  action: '+1-800-SYNAPSE',
                  color: 'orange'
                },
              ].map((way, i) => (
                <div key={i} className="bg-bg2 border border-border p-8 rounded-3xl hover:shadow-xl transition-all group">
                  <div className={`w-12 h-12 rounded-2xl bg-accent-soft flex items-center justify-center text-accent mb-6 group-hover:scale-110 transition-transform`}>
                    <way.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-text">{way.title}</h3>
                  <p className="text-text3 text-sm mb-6 leading-relaxed">{way.desc}</p>
                  <a href={way.action.includes('@') ? `mailto:${way.action}` : '#'} className={`text-accent font-bold hover:underline decoration-2 underline-offset-4`}>
                    {way.action}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-24 px-6">
          <div className="max-w-3xl mx-auto">
            <div className="text-center space-y-4 mb-16">
              <p className="text-cyan-600 text-xs font-bold uppercase tracking-[0.2em]">Quick Answers</p>
              <h2 className="text-4xl md:text-5xl font-bold font-display text-text">Frequently Asked Questions</h2>
              <p className="text-text3">Can't find what you're looking for? Drop us a message above!</p>
            </div>

            <div className="space-y-4">
              {[
                { 
                  q: "How long does it take to get a response?", 
                  a: "We typically respond to all inquiries within 24 hours during business days. For urgent matters, reach out via Discord for faster support."
                },
                { 
                  q: "Do you offer enterprise solutions?", 
                  a: "Yes! We have custom enterprise plans for schools, universities, and organizations. Contact us at enterprise@synapse.ai for more details."
                },
                { 
                  q: "Can I schedule a demo?", 
                  a: "Absolutely! Fill out the contact form above and mention \"Demo Request\" in your message. Our team will reach out to schedule a personalized walkthrough."
                },
                { 
                  q: "Where are you located?", 
                  a: "We're a fully remote team with members across the globe. Our headquarters is in San Francisco, CA, but we support learners worldwide 24/7."
                },
                { 
                  q: "How can I report a bug or technical issue?", 
                  a: "Use the contact form above and select \"Technical Issue\" as your topic. Include as much detail as possible, and our engineering team will investigate immediately."
                }
              ].map((faq, i) => (
                <div key={i} className="group border border-border rounded-2xl overflow-hidden hover:border-accent/30 transition-colors bg-bg2/30">
                  <details className="w-full">
                    <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-accent-soft flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors">
                          <HelpCircle className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-lg text-text">{faq.q}</span>
                      </div>
                      <Plus className="w-5 h-5 text-text3 group-open:hidden" />
                      <Minus className="w-5 h-5 text-text3 hidden group-open:block" />
                    </summary>
                    <div className="px-12 pb-6 text-text2 leading-relaxed">
                      {faq.a}
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        {!isAuthenticated && (
          <section className="py-24 px-6">
            <div className="max-w-5xl mx-auto bg-bg2 border border-border rounded-[40px] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-[100px] -mr-32 -mt-32" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-500/5 rounded-full blur-[100px] -ml-32 -mb-32" />
              
              <div className="relative z-10 space-y-8">
                <div className="flex items-center justify-center mx-auto">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm flex-shrink-0"><i className="fa-solid fa-brain text-white text-xl"></i></div><span className="font-display font-bold text-3xl tracking-tight text-text">{platform_name}</span>
                </div>              <h2 className="text-4xl md:text-5xl font-bold font-display text-text">Ready to Start Learning?</h2>
                <p className="text-text2 text-lg max-w-xl mx-auto">
                  Join 50,000+ students already transforming their future with AI-powered education. Your journey begins now.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <button className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-purple-600 px-10 py-4 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-accent/20 text-white transition-all">
                    Get Started Free
                  </button>
                  <button className="w-full sm:w-auto bg-bg border border-border px-10 py-4 rounded-full font-bold text-lg hover:bg-bg2 transition-all flex items-center justify-center gap-2 text-text">
                    <Mail className="w-5 h-5" />
                    Book a Demo
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="relative bg-bg2 pt-20 pb-10 border-t border-border">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-blue-500 via-purple-600 to-orange-500 opacity-50"></div>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm flex-shrink-0"><i className="fa-solid fa-brain text-white text-sm"></i></div><span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
              </div>
              <p className="text-text2 text-sm leading-relaxed max-w-xs">
                The definitive AI learning platform for the next generation. Learn smarter, faster, and together.
              </p>
              <div className="flex items-center gap-4 mt-2">
                {[X, Camera, Disc, Globe].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 rounded-full bg-bg2 border border-border flex items-center justify-center text-text3 hover:text-blue-600 hover:border-blue-600 transition-all shadow-sm">
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2">
              <h5 className="font-bold text-text mb-6 uppercase text-sm tracking-wider">Product</h5>
              <ul className="flex flex-col gap-4">
                {['Features', 'Pricing', 'Learning Paths', 'Mobile App'].map(item => (
                  <li key={item}><a href="#" className="text-text2 hover:text-blue-600 text-sm transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-2">
              <h5 className="font-bold text-text mb-6 uppercase text-sm tracking-wider">Resources</h5>
              <ul className="flex flex-col gap-4">
                {['Community', 'Help Center', 'Blog', 'API Docs'].map(item => (
                  <li key={item}><a href="#" className="text-text2 hover:text-purple-600 text-sm transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-4 bg-bg2/50 backdrop-blur-sm p-6 rounded-2xl border border-border shadow-lg">
              <h5 className="font-bold text-text mb-3 text-lg">Stay Updated</h5>
              <p className="text-text2 text-sm mb-6">Get learning tips and platform updates.</p>
              <form className="flex gap-2">
                <input type="email" placeholder="Enter your email" className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-sm text-text focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all" />
                <button type="submit" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:shadow-lg transition-all flex-shrink-0">
                  Subscribe
                </button>
              </form>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-border gap-4">
            <p className="text-text3 text-sm">© 2026 {platform_name} Learning. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="text-text3 hover:text-text text-sm transition-colors">Privacy Policy</a>
              <a href="#" className="text-text3 hover:text-text text-sm transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ContactPage;
