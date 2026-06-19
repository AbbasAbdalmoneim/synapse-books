import React from 'react';
import { useSettings } from '../context/SettingsContext';
import { 
  ArrowRight, 
  Zap, 
  CheckCircle2, 
  Star, 
  BookOpen, 
  Clock, 
  BarChart3, 
  Layout, 
  Code,
  Globe,
  Database,
  Brain,
  X,
  Camera,
  Disc,
  Play,
  ArrowLeft,
  Search,
  Users
} from 'lucide-react';

const RoadmapDetails = ({ roadmapId, onBack }) => {
  const { platform_name } = useSettings();
  // Mock data based on the HTML files
  const roadmapData = {
    'full-stack': {
      title: 'Full-Stack Web Engineering',
      description: 'Master the complete web development stack from frontend fundamentals to backend architecture. Build production-ready applications with modern technologies and industry best practices.',
      level: 'Beginner to Advanced',
      duration: '120 Hours',
      modulesCount: 6,
      learners: '12,000+',
      rating: 4.9,
      heroGradient: 'linear-gradient(135deg, #EBF5FF 0%, #F3E8FF 100%)',
      technologies: [
        { name: 'HTML5', icon: <Code className="text-orange-600" /> },
        { name: 'CSS3', icon: <Globe className="text-blue-600" /> },
        { name: 'JavaScript', icon: <Zap className="text-yellow-500" /> },
        { name: 'React', icon: <Layout className="text-cyan-500" /> },
        { name: 'Node.js', icon: <Code className="text-green-600" /> },
        { name: 'PostgreSQL', icon: <Database className="text-purple-600" /> }
      ],
      modules: [
        {
          id: '01',
          title: 'Frontend Fundamentals',
          description: 'Build a solid foundation in HTML, CSS, and JavaScript. Learn responsive design, modern CSS frameworks, and DOM manipulation. Create beautiful, interactive user interfaces from scratch.',
          duration: '4 Weeks',
          hours: '30 Hours',
          level: 'Beginner Friendly',
          accent: 'cyan',
          books: [
            { title: 'HTML & CSS', image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/04ad91ffc2-ecdce7b48269c801cc09.png' },
            { title: 'JavaScript Basics', image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/65ec981727-556ab7d745bd52c4bebc.png' }
          ]
        },
        {
          id: '02',
          title: 'JavaScript Deep Dive',
          description: 'Master advanced JavaScript concepts including ES6+, asynchronous programming, closures, prototypes, and functional programming patterns. Build complex applications with confidence.',
          duration: '5 Weeks',
          hours: '40 Hours',
          level: 'Intermediate',
          accent: 'purple',
          books: [
            { title: "You Don't Know JS", image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/9138743891-348555511591e062ebe6.png' },
            { title: 'Eloquent JavaScript', image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/2f074225a9-baa57cd925ef64951939.png' }
          ]
        }
      ]
    },
    'data-science': {
      title: 'Data Science & Machine Learning',
      description: 'Master the art of extracting insights from data and building intelligent systems that learn and adapt.',
      level: 'Intermediate to Expert',
      duration: '150 Hours',
      modulesCount: 8,
      learners: '18,500+',
      rating: 4.8,
      heroGradient: 'linear-gradient(135deg, #EBF5FF 0%, #F3E8FF 100%)',
      technologies: [
        { name: 'Python', icon: <Code className="text-blue-600" /> },
        { name: 'NumPy', icon: <BarChart3 className="text-purple-600" /> },
        { name: 'Pandas', icon: <BarChart3 className="text-cyan-600" /> },
        { name: 'Scikit-Learn', icon: <Brain className="text-orange-600" /> },
        { name: 'TensorFlow', icon: <Brain className="text-yellow-600" /> },
        { name: 'PyTorch', icon: <Zap className="text-red-600" /> }
      ],
      modules: [
        {
          id: '01',
          title: 'Foundations of Data Science',
          description: 'Build a solid mathematical foundation with Linear Algebra, Statistics, and Probability. Master Python for data science with NumPy and core programming concepts essential for ML.',
          duration: '5 Weeks',
          hours: '35 Hours',
          level: 'Intermediate',
          accent: 'cyan',
          books: [
            { title: 'Linear Algebra', image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/66d8c7e57b-cee4af87ec0cbe4d35df.png' },
            { title: 'Python for DS', image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/fd816a6c12-7bee0712b7066ba60f3c.png' }
          ]
        }
      ]
    },
    'ui-ux': {
      title: 'UI/UX Design Mastery',
      description: 'Create stunning user experiences. Master the full design process from deep user research to high-fidelity prototyping and design systems.',
      level: 'Beginner Friendly',
      duration: '90 Hours',
      modulesCount: 5,
      learners: '8,500+',
      rating: 4.9,
      heroGradient: 'linear-gradient(135deg, #FFF5F7 0%, #F3E8FF 100%)',
      technologies: [
        { name: 'Figma', icon: <Layout className="text-purple-600" /> },
        { name: 'User Research', icon: <Globe className="text-blue-600" /> },
        { name: 'Wireframing', icon: <Layout className="text-cyan-600" /> },
        { name: 'Prototyping', icon: <Zap className="text-pink-600" /> },
        { name: 'Design Systems', icon: <Layout className="text-orange-600" /> },
        { name: 'Usability Testing', icon: <CheckCircle2 className="text-green-600" /> }
      ],
      modules: [
        {
          id: '01',
          title: 'Introduction to UX & User Research',
          description: "Focus on understanding user needs, empathy maps, and conducting interviews. Learn to think from the user's perspective and build products that truly solve problems.",
          duration: '3 Weeks',
          hours: '18 Hours',
          level: 'Beginner Friendly',
          accent: 'pink',
          books: [
            { title: 'Design of Everyday Things', image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/233f14571b-d7a797c5d96e8c0b98d1.png' },
            { title: "Don't Make Me Think", image: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/ce96168e31-52a6da3847f451240edf.png' }
          ]
        }
      ]
    }
  };

  const data = roadmapData[roadmapId] || roadmapData['full-stack'];

  return (
    <div className="antialiased selection:bg-accent/30 selection:text-accent bg-bg font-inter transition-colors duration-300">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-bg2/85 backdrop-blur-md border-b border-border transition-all duration-300">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
          <div onClick={onBack} className="flex items-center gap-3 cursor-pointer group">
            <div className="w-8 h-8 flex items-center justify-center flex-shrink-0"><img src="/brand/logo-purple.png" className="w-full h-full object-contain logo-light-theme" alt={platform_name} /><img src="/brand/logo-white.png" className="w-full h-full object-contain logo-dark-theme" alt={platform_name} /></div><span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
          </div>
          <div className="hidden md:flex items-center gap-8 bg-bg2/80 px-8 py-3 rounded-[20px] border border-border backdrop-blur-md shadow-sm">
            <a href="#" className="text-sm font-medium text-text2 hover:text-cyan-600 transition-colors">Home</a>
            <a href="#" className="text-sm font-medium text-text2 hover:text-purple-600 transition-colors">Superpowers</a>
            <a href="#" className="text-sm font-medium text-text2 hover:text-orange-500 transition-colors">Library</a>
            <a href="#" className="text-sm font-medium text-text2 hover:text-text transition-colors">Community</a>
          </div>
          <div className="flex items-center gap-4">
            <button className="hidden lg:block text-sm font-medium text-text2 hover:text-text px-4 py-2 transition-colors">Login</button>
            <button className="bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-6 py-2.5 rounded-full font-semibold text-sm hover:shadow-lg transition-all">Get Started</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-16 relative overflow-hidden bg-bg">
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none"></div>
        
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 bg-bg2/90 border border-border px-4 py-2 rounded-full mb-6 backdrop-blur-sm shadow-sm">
                <Zap className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-semibold text-text2">Learning Roadmap</span>
              </div>
              
              <h1 className="font-display font-bold text-5xl lg:text-6xl leading-tight mb-6 text-text">
                {data.title} <span className="bg-gradient-to-r from-cyan-500 via-purple-600 to-orange-500 bg-clip-text text-transparent">Roadmap</span>
              </h1>
              
              <p className="text-lg text-text2 leading-relaxed mb-8 max-w-2xl">
                {data.description}
              </p>
              
              <div className="flex flex-wrap items-center gap-3 mb-8">
                <div className="px-4 py-2 bg-bg2 border border-border rounded-full text-sm font-medium text-text2 shadow-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-cyan-500" /> {data.level}
                </div>
                <div className="px-4 py-2 bg-bg2 border border-border rounded-full text-sm font-medium text-text2 shadow-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-purple-600" /> {data.duration}
                </div>
                <div className="px-4 py-2 bg-bg2 border border-border rounded-full text-sm font-medium text-text2 shadow-sm flex items-center gap-2">
                  <Layout className="w-4 h-4 text-orange-500" /> {data.modulesCount} Modules
                </div>
              </div>
            </div>
            
            <div className="lg:col-span-5">
              <div className="bg-bg2/85 backdrop-blur-md rounded-3xl p-8 border border-border shadow-xl sticky top-28">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-full mb-4">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-bold text-green-700">Free Forever</span>
                  </div>
                  <p className="text-sm text-text2 mb-6">Join <span className="font-bold text-text">{data.learners}</span> learners on this path</p>
                </div>
                
                <button className="w-full py-4 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-2xl font-bold text-white text-lg hover:shadow-2xl transition-all transform hover:-translate-y-1 mb-4">
                  <Zap className="inline mr-2 w-5 h-5" /> Start This Path for Free
                </button>
                
                <div className="grid grid-cols-2 gap-4 pt-6 border-t border-border">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-cyan-500 mb-1">{data.learners.replace('+', '')}</div>
                    <div className="text-xs text-text2">Active Learners</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-1">{data.rating}</div>
                    <div className="text-xs text-text2 flex items-center justify-center gap-1">
                      <Star className="w-3 h-3 text-orange-400 fill-orange-400" />
                      Rating
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="py-16 bg-bg">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <h3 className="text-center font-display text-2xl font-bold text-text mb-8">Technologies You'll Master</h3>
          
          <div className="flex flex-wrap justify-center items-center gap-6">
            {data.technologies.map((tech, index) => (
              <div key={index} className="bg-bg2/85 backdrop-blur-md px-6 py-4 rounded-2xl border border-border hover:border-blue-300 hover:shadow-md transition-all group">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    {tech.icon}
                  </div>
                  <span className="font-semibold text-text2">{tech.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Curriculum Section */}
      <section className="py-24 bg-bg2/40 relative overflow-hidden">
        <div className="absolute top-1/4 left-0 w-[600px] h-[600px] bg-purple-500/5 blur-[150px] rounded-full pointer-events-none"></div>
        
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-purple-600 font-bold tracking-wider uppercase text-sm mb-3">Your Learning Journey</h2>
            <h3 className="font-display text-4xl lg:text-5xl font-bold mb-6 text-text">Curriculum & Books</h3>
            <p className="text-text2 text-lg max-w-2xl mx-auto">A carefully curated step-by-step path with hand-picked books and resources to guide you from beginner to expert.</p>
          </div>
          
          <div className="max-w-4xl mx-auto relative">
            <div className="absolute left-12 top-0 bottom-0 w-1 bg-gradient-to-b from-cyan-500 via-purple-600 to-orange-500 opacity-30 hidden lg:block"></div>
            
            <div className="space-y-12">
              {data.modules.map((module) => (
                <div key={module.id} className="relative">
                  <div className="lg:ml-24">
                    <div className={`absolute left-[-3rem] top-8 w-16 h-16 rounded-2xl bg-gradient-to-br ${module.accent === 'cyan' ? 'from-cyan-400 to-cyan-600' : 'from-purple-400 to-purple-600'} flex items-center justify-center shadow-xl hidden lg:flex`}>
                      <span className="font-display font-bold text-white text-xl">{module.id}</span>
                    </div>
                    
                    <div className="bg-bg2/85 backdrop-blur-md rounded-3xl p-8 border border-border hover:border-cyan-300 hover:shadow-xl transition-all">
                      <div className="flex items-start justify-between mb-6">
                        <div>
                          <div className={`lg:hidden inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${module.accent === 'cyan' ? 'from-cyan-400 to-cyan-600' : 'from-purple-400 to-purple-600'} mb-4 text-white font-bold`}>
                            {module.id}
                          </div>
                          <h4 className="font-display text-2xl font-bold text-text mb-2">{module.title}</h4>
                          <p className="text-text2 leading-relaxed max-w-2xl">
                            {module.description}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 mb-6 flex-wrap">
                        <span className="px-3 py-1.5 bg-cyan-500/10 text-cyan-500 rounded-full text-xs font-semibold border border-cyan-500/20">{module.duration}</span>
                        <span className="px-3 py-1.5 bg-accent-soft text-purple-600 rounded-full text-xs font-semibold border border-accent/20">{module.hours}</span>
                        <span className="px-3 py-1.5 bg-green-500/10 text-green-500 rounded-full text-xs font-semibold border border-green-500/20">{module.level}</span>
                      </div>
                      
                      <div>
                        <h5 className="font-semibold text-text mb-4 flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-cyan-500" />
                          Recommended Books
                        </h5>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          {module.books.map((book, bIndex) => (
                            <div key={bIndex} className="group cursor-pointer">
                              <div className="bg-bg2 rounded-xl p-3 border border-border hover:border-cyan-300 hover:shadow-md transition-all h-40 flex items-center justify-center overflow-hidden">
                                <img className="w-full h-full object-cover rounded-lg" src={book.image} alt={book.title} />
                              </div>
                              <p className="text-xs text-text2 mt-2 text-center font-medium">{book.title}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-24 relative overflow-hidden bg-gradient-to-br from-purple-600 to-cyan-600">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-bg2 blur-[100px] rounded-full"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-bg2 blur-[100px] rounded-full"></div>
        </div>
        
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 text-center relative z-10">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-6">
              Ready to Build Your Future?
            </h2>
            <p className="text-xl text-white/90 mb-10 leading-relaxed">
              Your AI tutor is waiting. Start your journey today—completely free.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button className="px-10 py-5 bg-bg2 text-purple-600 rounded-2xl font-bold text-lg hover:bg-bg transition-all transform hover:-translate-y-1 shadow-2xl flex items-center gap-2">
                <Zap className="w-5 h-5" /> Create Free Account
              </button>
              <button className="px-10 py-5 bg-bg2/10 backdrop-blur-sm border-2 border-white text-white rounded-2xl font-bold text-lg hover:bg-bg2/20 transition-all flex items-center gap-2">
                <Play className="w-5 h-5" /> Watch Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-bg2 pt-20 pb-10 border-t border-border overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-500 via-purple-600 to-orange-500 opacity-50"></div>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center flex-shrink-0"><img src="/brand/logo-purple.png" className="w-full h-full object-contain logo-light-theme" alt={platform_name} /><img src="/brand/logo-white.png" className="w-full h-full object-contain logo-dark-theme" alt={platform_name} /></div><span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
              </div>
              <p className="text-text2 text-sm leading-relaxed max-w-xs">
                The definitive AI learning platform for the next generation. Learn smarter, faster, and together.
              </p>
              <div className="flex items-center gap-4 mt-2">
                {[X, Camera, Disc, Globe].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 rounded-full bg-bg2 border border-border flex items-center justify-center text-text3 hover:text-cyan-600 hover:border-cyan-300 transition-all shadow-sm">
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2">
              <h5 className="font-bold text-text mb-6 uppercase text-sm tracking-wider">Product</h5>
              <ul className="flex flex-col gap-4">
                {['Features', 'Pricing', 'Roadmaps', 'Mobile App'].map(item => (
                  <li key={item}><a href="#" className="text-text2 hover:text-cyan-600 text-sm transition-colors">{item}</a></li>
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
            <p className="text-text3 text-sm">© 2026 Synapse Learning. All rights reserved.</p>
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

export default RoadmapDetails;


