import React from 'react';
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
  HelpCircle,
  Plus,
  Minus,
  Globe,
  LifeBuoy,
  Zap,
  Home,
  Layout,
  Library,
  Users
} from 'lucide-react';

const ContactPage = () => {
  return (
    <div className="min-h-screen bg-bg text-text font-sans selection:bg-accent/30">
      {/* Header/Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/5 backdrop-blur-md sticky top-0 z-50 bg-bg/80">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-accent to-pink rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="text-xl font-bold font-syne tracking-tight">Synapse</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-text2">
          {[
            { name: 'Home', icon: Home },
            { name: 'Dashboard', icon: Layout },
            { name: 'Library', icon: Library },
            { name: 'Community', icon: Users },
          ].map((item) => (
            <a key={item.name} href="#" className="flex items-center gap-2 hover:text-text transition-colors">
              <item.icon className="w-4 h-4" />
              {item.name}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <button className="text-sm font-medium text-text2 hover:text-text transition-colors">Login</button>
          <button className="bg-white text-bg px-5 py-2 rounded-full text-sm font-bold hover:bg-white/90 transition-all shadow-glow">
            Get Started
          </button>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="relative px-6 pt-16 pb-24 overflow-hidden">
          {/* Background Glows */}
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-accent/20 rounded-full blur-[120px] -z-10" />
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-pink/10 rounded-full blur-[120px] -z-10" />
          
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-start">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                We're here to help
              </div>
              
              <h1 className="text-6xl md:text-7xl font-bold font-syne leading-tight">
                Got a <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange to-pink">glitch?</span><br />
                Or just wanna<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan to-accent">say hi?</span>
              </h1>

              <div className="flex flex-wrap gap-8 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-cyan/10 flex items-center justify-center text-cyan">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Fast Response</p>
                    <p className="text-text3 text-xs">Usually within 24 hours</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                    <LifeBuoy className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">24/7 Support</p>
                    <p className="text-text3 text-xs">Always here for you</p>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className="bg-card/50 backdrop-blur-xl border border-white/5 p-8 rounded-3xl shadow-glowHero">
                <form className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text2 ml-1">Your Name</label>
                    <input 
                      type="text" 
                      placeholder="What should we call you?"
                      className="w-full bg-bg2/50 border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-accent/50 transition-colors placeholder:text-text3"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text2 ml-1">Email Address</label>
                    <input 
                      type="email" 
                      placeholder="Where do we send the good stuff?"
                      className="w-full bg-bg2/50 border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-accent/50 transition-colors placeholder:text-text3"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text2 ml-1">Your Message</label>
                    <textarea 
                      placeholder="Tell us what's on your mind..."
                      rows={4}
                      className="w-full bg-bg2/50 border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-accent/50 transition-colors placeholder:text-text3 resize-none"
                    />
                  </div>
                  <button className="w-full bg-gradient-to-r from-cyan to-accent hover:from-cyan/90 hover:to-accent/90 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-accent/20 group">
                    Launch Message
                    <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:pt-20 space-y-12">
              {/* Illustration Placeholder / Image */}
              <div className="relative aspect-square max-w-md mx-auto">
                <div className="absolute inset-0 bg-gradient-to-tr from-accent/20 to-pink/20 rounded-full blur-3xl animate-pulse" />
                <div className="relative z-10 w-full h-full rounded-3xl overflow-hidden border border-white/5 bg-card/30 backdrop-blur-sm flex items-center justify-center">
                  {/* In a real app, this would be the hero.png from the assets */}
                  <div className="text-center p-8">
                    <div className="w-24 h-24 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Zap className="w-12 h-12 text-accent" />
                    </div>
                    <p className="text-xl font-syne font-bold">Innovation at your fingertips</p>
                    <p className="text-text3 mt-2">Join 12.4k users today</p>
                  </div>
                </div>
                
                {/* Floating Stats */}
                <div className="absolute -top-6 -right-6 bg-card2/80 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-xl animate-bounce duration-[3000ms]">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-cyan/20 flex items-center justify-center text-cyan">
                        <Send className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-text3">Messages Sent</p>
                        <p className="text-lg font-bold">12.4k</p>
                      </div>
                   </div>
                </div>

                <div className="absolute -bottom-6 -left-6 bg-card2/80 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-xl animate-bounce delay-700 duration-[3500ms]">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-pink/20 flex items-center justify-center text-pink">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-text3">Avg Response</p>
                        <p className="text-lg font-bold">&lt; 2 hours</p>
                      </div>
                   </div>
                </div>
              </div>

              {/* Follow Us */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold font-syne text-center lg:text-left">Follow Us</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { icon: Camera, label: 'Instagram', handle: '@Synapse_HQ', color: 'pink' },
                    { icon: X, label: 'X (Twitter)', handle: '@Synapse_HQ', color: 'cyan' },
                    { icon: Disc, label: 'Discord', handle: '@Synapse_HQ', color: 'accent' },
                    { icon: Play, label: 'TikTok', handle: '@Synapse_HQ', color: 'orange' },
                  ].map((social, i) => (
                    <a key={i} href="#" className="bg-card/40 border border-white/5 p-4 rounded-2xl hover:border-white/20 transition-all group text-center">
                      <div className={`w-10 h-10 mx-auto mb-3 rounded-xl bg-${social.color}/10 flex items-center justify-center text-${social.color} group-hover:scale-110 transition-transform`}>
                        <social.icon className="w-5 h-5" />
                      </div>
                      <p className="text-[10px] text-text3 font-bold uppercase tracking-widest">{social.label}</p>
                      <p className="text-xs font-medium mt-1">{social.handle}</p>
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
              <p className="text-orange text-xs font-bold uppercase tracking-[0.2em]">Other ways to connect</p>
              <h2 className="text-4xl md:text-5xl font-bold font-syne">We're Always Listening</h2>
              <p className="text-text3 max-w-2xl mx-auto">Choose the channel that works best for you. We're available across multiple platforms.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                { 
                  icon: Mail, 
                  title: 'Email Us', 
                  desc: 'For detailed inquiries and support requests', 
                  action: 'hello@synapse.ai',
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
                <div key={i} className="bg-card/50 border border-white/5 p-8 rounded-3xl hover:bg-card/80 transition-all group">
                  <div className={`w-12 h-12 rounded-2xl bg-${way.color}/10 flex items-center justify-center text-${way.color} mb-6 group-hover:scale-110 transition-transform`}>
                    <way.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{way.title}</h3>
                  <p className="text-text3 text-sm mb-6 leading-relaxed">{way.desc}</p>
                  <a href="#" className={`text-${way.color} font-bold hover:underline decoration-2 underline-offset-4`}>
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
              <p className="text-cyan text-xs font-bold uppercase tracking-[0.2em]">Quick Answers</p>
              <h2 className="text-4xl md:text-5xl font-bold font-syne">Frequently Asked Questions</h2>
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
                <div key={i} className="group border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-colors">
                  <details className="w-full">
                    <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent/20 transition-colors">
                          <HelpCircle className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-lg">{faq.q}</span>
                      </div>
                      <Plus className="w-5 h-5 text-text3 group-open:hidden" />
                      <Minus className="w-5 h-5 text-text3 hidden group-open:block" />
                    </summary>
                    <div className="px-12 pb-6 text-text3 leading-relaxed">
                      {faq.a}
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 px-6">
          <div className="max-w-5xl mx-auto bg-gradient-to-br from-bg2 to-bg3 border border-white/5 rounded-[40px] p-12 md:p-20 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent/20 rounded-full blur-[100px] -mr-32 -mt-32" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink/10 rounded-full blur-[100px] -ml-32 -mb-32" />
            
            <div className="relative z-10 space-y-8">
              <div className="w-16 h-16 bg-gradient-to-br from-accent to-pink rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-accent/20">
                <Zap className="w-8 h-8 text-white fill-white" />
              </div>
              <h2 className="text-4xl md:text-5xl font-bold font-syne">Ready to Start Learning?</h2>
              <p className="text-text2 text-lg max-w-xl mx-auto">
                Join 50,000+ students already transforming their future with AI-powered education. Your journey begins now.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <button className="w-full sm:w-auto bg-gradient-to-r from-cyan to-accent px-10 py-4 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-accent/20 transition-all">
                  Get Started Free
                </button>
                <button className="w-full sm:w-auto bg-white/5 border border-white/10 px-10 py-4 rounded-full font-bold text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                  <Mail className="w-5 h-5" />
                  Book a Demo
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 pt-20 pb-10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-12 mb-20">
            <div className="col-span-2 space-y-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-accent to-pink rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white fill-white" />
                </div>
                <span className="text-xl font-bold font-syne">Synapse</span>
              </div>
              <p className="text-text3 text-sm max-w-xs leading-relaxed">
                The definitive AI learning platform for the next generation. Learn smarter, faster, and together.
              </p>
              <div className="flex items-center gap-4">
                {[X, Camera, Disc, Globe].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-text3 hover:text-text hover:border-white/20 transition-all">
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
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent/50 transition-colors"
                />
                <button className="bg-accent text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-accent/90 transition-all">
                  Subscribe
                </button>
              </form>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 border-t border-white/5 text-[10px] font-bold uppercase tracking-widest text-text3">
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
