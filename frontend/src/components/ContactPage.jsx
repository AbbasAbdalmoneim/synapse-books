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
  Loader2
} from 'lucide-react';

const ContactPage = ({ onNavigate }) => {
  const { isAuthenticated } = useAuth();
  const { platform_name, support_email } = useSettings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState('');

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

  return (
    <div className="min-h-screen bg-bg text-text font-inter selection:bg-accent/30 transition-colors duration-300">
      {/* Header/Navbar */}
      {/* --- NAVBAR --- */}
      {!isAuthenticated && (
        <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-8 h-16 bg-bg/80 backdrop-blur-xl border-b border-border">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => onNavigate && onNavigate('Home')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm flex-shrink-0"><i className="fa-solid fa-brain text-white text-sm"></i></div><span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
          </div>
          <div className="hidden lg:flex items-center gap-10">
            {[
              { name: 'Home', target: 'Home' },
              { name: 'Library', target: 'Library' },
              { name: 'Roadmaps', target: 'Learning Paths' },
              { name: 'Community', target: 'Community' },
              { name: 'Contact', target: 'Contact' },
            ].map((item) => (
              <button 
                key={item.name} 
                onClick={() => onNavigate && onNavigate(item.target)}
                className="flex items-center gap-2 text-sm font-bold transition-all uppercase tracking-widest text-text2 hover:text-text"
              >
                {item.name}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => onNavigate && onNavigate('Login')} className="text-text2 hover:text-text text-sm font-bold transition-all px-4 py-2 uppercase tracking-widest">
              Login
            </button>
            <button onClick={() => onNavigate && onNavigate('Sign Up')} className="bg-text text-bg text-sm font-extrabold px-6 py-2.5 rounded-full shadow-glow2 hover:scale-105 transition-all tracking-wide">
              Sign Up
            </button>
          </div>
        </nav>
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
                <div className="absolute inset-0 bg-gradient-to-tr from-accent/10 to-pink/10 rounded-full blur-3xl animate-pulse" />
                <div className="relative z-10 w-full h-full rounded-3xl overflow-hidden border border-border bg-bg2/30 backdrop-blur-sm flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="w-24 h-24 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Zap className="w-12 h-12 text-accent" />
                    </div>
                    <p className="text-xl font-display font-bold text-text">Innovation at your fingertips</p>
                    <p className="text-text3 mt-2">Join 12.4k users today</p>
                  </div>
                </div>
                
                {/* Floating Stats */}
                <div className="absolute -top-6 -right-6 bg-bg2/80 backdrop-blur-md border border-border p-4 rounded-2xl shadow-xl animate-bounce duration-[3000ms]">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-600">
                        <Send className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-text3">Messages Sent</p>
                        <p className="text-lg font-bold text-text">12.4k</p>
                      </div>
                   </div>
                </div>

                <div className="absolute -bottom-6 -left-6 bg-bg2/80 backdrop-blur-md border border-border p-4 rounded-2xl shadow-xl animate-bounce delay-700 duration-[3500ms]">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-pink-500/20 flex items-center justify-center text-pink-500">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-text3">Avg Response</p>
                        <p className="text-lg font-bold text-text">&lt; 2 hours</p>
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
      <footer className="border-t border-border pt-20 pb-10 px-6 bg-bg transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-12 mb-20">
            <div className="col-span-2 space-y-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white fill-white" />
                </div>
                <span className="text-xl font-bold font-display text-text">{platform_name}</span>
              </div>
              <p className="text-text3 text-sm max-w-xs leading-relaxed">
                The definitive AI learning platform for the next generation. Learn smarter, faster, and together.
              </p>
              <div className="flex items-center gap-4">
                {[X, Camera, Disc, Globe].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-text3 hover:text-text hover:border-accent/30 transition-all">
                    <Icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="font-bold text-sm uppercase tracking-widest text-text2">Product</h4>
              <ul className="space-y-4 text-sm text-text3">
                <li><a href="#" className="hover:text-accent transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Mobile App</a></li>
                <li><a href="#" className="hover:text-accent transition-colors flex items-center gap-2">
                  Enterprise <span className="text-[10px] bg-accent/20 text-accent px-1.5 py-0.5 rounded-full">NEW</span>
                </a></li>
              </ul>
            </div>

            <div className="space-y-6">
              <h4 className="font-bold text-sm uppercase tracking-widest text-text2">Resources</h4>
              <ul className="space-y-4 text-sm text-text3">
                <li><a href="#" className="hover:text-accent transition-colors">Community Hub</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">API Docs</a></li>
                <li><a href="#" className="hover:text-accent transition-colors">Blog</a></li>
              </ul>
            </div>

            <div className="col-span-2 space-y-6">
              <h4 className="font-bold text-sm uppercase tracking-widest text-text2">Stay Updated</h4>
              <p className="text-text3 text-sm">Get the latest AI learning tips and platform updates directly to your inbox.</p>
              <form className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Enter your email"
                  className="flex-1 bg-bg border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent/50 transition-colors text-text"
                />
                <button className="bg-accent text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-accent/90 transition-all">
                  Subscribe
                </button>
              </form>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 border-t border-border text-[10px] font-bold uppercase tracking-widest text-text3">
            <p>© 2026 Synapse Learning. All rights reserved.</p>
            <div className="flex items-center gap-8">
              <a href="#" className="hover:text-text transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-text transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ContactPage;
