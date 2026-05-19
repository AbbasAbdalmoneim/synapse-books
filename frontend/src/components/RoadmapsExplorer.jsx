import React from 'react';
import { 
  ArrowRight, 
  Code, 
  Brain, 
  Smartphone, 
  Clock, 
  Sparkles,
  Zap,
  Layout,
  Globe,
  Camera,
  Disc,
  X,
  Target,
  Trophy,
  Users,
  Search,
  BookOpen
} from 'lucide-react';

const RoadmapsExplorer = ({ onSelectRoadmap }) => {
  const roadmaps = [
    {
      id: 'full-stack',
      title: 'Full-Stack Web Engineering',
      icon: <Code className="text-white text-2xl" />,
      gradient: 'from-blue-400 to-cyan-500',
      level: 'Beginner to Advanced',
      duration: '120 Hours',
      description: 'Master frontend and backend development. Build production-ready web applications with modern frameworks and best practices.',
      levelColor: 'bg-green-100 text-green-700',
      accentColor: 'text-cyan-600'
    },
    {
      id: 'data-science',
      title: 'Data Science & Machine Learning',
      icon: <Brain className="text-white text-2xl" />,
      gradient: 'from-purple-400 to-pink-500',
      level: 'Intermediate to Expert',
      duration: '150 Hours',
      description: 'Learn Python, statistics, ML algorithms, and deep learning. Build intelligent systems and predictive models from scratch.',
      levelColor: 'bg-orange-100 text-orange-700',
      accentColor: 'text-purple-600'
    },
    {
      id: 'ui-ux',
      title: 'UI/UX Design Mastery',
      icon: <Layout className="text-white text-2xl" />,
      gradient: 'from-pink-400 to-rose-500',
      level: 'Beginner Friendly',
      duration: '90 Hours',
      description: 'Create stunning user experiences. Master Figma, design systems, user research, prototyping, and modern design principles.',
      levelColor: 'bg-blue-100 text-blue-700',
      accentColor: 'text-pink-500'
    },
    {
      id: 'mobile-dev',
      title: 'Mobile App Development',
      icon: <Smartphone className="text-white text-2xl" />,
      gradient: 'from-green-400 to-emerald-500',
      level: 'Beginner to Advanced',
      duration: '110 Hours',
      description: 'Build native iOS and Android apps with React Native and Flutter. Deploy to app stores and reach millions of users.',
      levelColor: 'bg-green-100 text-green-700',
      accentColor: 'text-green-600'
    },
    {
      id: 'cloud-devops',
      title: 'Cloud & DevOps Engineering',
      icon: <Globe className="text-white text-2xl" />,
      gradient: 'from-orange-400 to-red-500',
      level: 'Intermediate Level',
      duration: '130 Hours',
      description: 'Master AWS, Docker, Kubernetes, CI/CD pipelines. Automate infrastructure and deploy scalable cloud applications.',
      levelColor: 'bg-purple-100 text-purple-700',
      accentColor: 'text-orange-500'
    },
    {
      id: 'cybersecurity',
      title: 'Cybersecurity Fundamentals',
      icon: <Target className="text-white text-2xl" />,
      gradient: 'from-indigo-400 to-purple-500',
      level: 'Beginner to Intermediate',
      duration: '100 Hours',
      description: 'Learn ethical hacking, network security, cryptography, and threat detection. Protect systems from cyber attacks.',
      levelColor: 'bg-red-100 text-red-700',
      accentColor: 'text-indigo-600'
    }
  ];

  return (
    <div className="antialiased selection:bg-purple-600 selection:text-white bg-white font-inter">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 transition-all duration-300">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group">
            <img src="/brand/logo-side.png" alt="Synapse" className="h-8 object-contain" />
          </div>
          <div className="hidden md:flex items-center gap-8 bg-white/60 px-8 py-3 rounded-[20px] border border-gray-200 backdrop-blur-md shadow-sm">
            <a href="#" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">Home</a>
            <a href="#" className="text-sm font-medium text-purple-600 transition-colors">Roadmaps</a>
            <a href="#" className="text-sm font-medium text-gray-600 hover:text-orange-500 transition-colors">Library</a>
            <a href="#" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Community</a>
          </div>
          <div className="flex items-center gap-4">
            <button className="hidden lg:block text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2 transition-colors">Login</button>
            <button className="bg-gray-900 text-white px-6 py-2.5 rounded-full font-semibold text-sm hover:bg-blue-600 transition-all shadow-lg hover:shadow-xl">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden h-[500px] flex items-center bg-gradient-to-br from-blue-50 via-purple-50/30 to-orange-50/20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-400/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 w-full relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/80 border border-gray-200 px-4 py-2 rounded-full mb-8 backdrop-blur-sm shadow-sm">
              <span className="w-2 h-2 rounded-full bg-purple-600 shadow-lg animate-pulse"></span>
              <span className="text-sm font-medium text-gray-700">Expertly Curated Learning Paths</span>
            </div>
            <h1 className="font-display font-bold text-6xl lg:text-7xl leading-[1.1] tracking-tight mb-6 text-gray-900">
              Discover Your Perfect <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-orange-500 bg-clip-text text-transparent">Learning Path</span>
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Explore expert-curated tracks or let our AI build a custom curriculum tailored to your exact goals.
            </p>
          </div>
        </div>
      </section>

      {/* Custom Path CTA Banner */}
      <section className="py-12 relative bg-gray-50">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <div className="relative overflow-hidden bg-gradient-to-br from-white to-purple-50/30 rounded-3xl p-10 lg:p-12 shadow-xl border border-gray-100">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="font-display font-bold text-3xl lg:text-4xl text-gray-900 mb-4">
                  Want a personalized journey?
                </h2>
                <p className="text-lg text-gray-600 leading-relaxed">
                  Tell us your goals, level, and interests, and Synapse AI will generate a unique roadmap just for you in seconds.
                </p>
              </div>
              <div className="flex justify-end">
                <button className="group relative text-white px-10 py-5 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all overflow-hidden bg-[#E56A39]">
                  <span className="relative z-10 flex items-center gap-3">
                    <Sparkles className="w-5 h-5" />
                    Generate My Custom Path
                    <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Popular Roadmaps Section */}
      <section className="py-20 relative bg-gray-50">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          {/* Section Header */}
          <div className="mb-12">
            <h2 className="font-display font-bold text-4xl lg:text-5xl text-gray-900 mb-4">
              Explore Popular Roadmaps
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl">
              Choose from expertly designed learning paths crafted by industry professionals
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-12">
            <button className="px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-blue-500 text-white font-semibold text-sm shadow-lg hover:shadow-xl transition-all">
              All
            </button>
            {['Web Development', 'Data Science', 'UI/UX Design', 'Mobile Development', 'Cloud & DevOps'].map((filter) => (
              <button key={filter} className="px-6 py-2.5 rounded-full bg-white border border-gray-200 text-gray-700 font-medium text-sm hover:border-blue-500 hover:text-blue-500 transition-all">
                {filter}
              </button>
            ))}
          </div>

          {/* Roadmap Cards Grid */}
          <div className="grid lg:grid-cols-3 gap-8">
            {roadmaps.map((roadmap) => (
              <div key={roadmap.id} className="group bg-white rounded-3xl p-8 border border-gray-200 shadow-sm hover:-translate-y-2 hover:shadow-xl transition-all duration-300">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${roadmap.gradient} flex items-center justify-center mb-6 shadow-lg`}>
                  {roadmap.icon}
                </div>
                <h3 className="font-display font-bold text-2xl text-gray-900 mb-3">
                  {roadmap.title}
                </h3>
                <div className="flex items-center gap-3 mb-4">
                  <span className={`px-3 py-1 rounded-full ${roadmap.levelColor} text-xs font-semibold`}>
                    {roadmap.level}
                  </span>
                  <span className="flex items-center gap-1 text-gray-600 text-sm">
                    <Clock className="w-4 h-4" />
                    {roadmap.duration}
                  </span>
                </div>
                <p className="text-gray-600 leading-relaxed mb-6">
                  {roadmap.description}
                </p>
                <button 
                  onClick={() => onSelectRoadmap(roadmap.id)}
                  className={`${roadmap.accentColor} font-semibold text-sm hover:gap-3 flex items-center gap-2 transition-all group`}
                >
                  Preview Path
                  <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-white pt-20 pb-10 border-t border-gray-200">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-blue-500 via-purple-600 to-orange-500 opacity-50"></div>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <img src="/brand/logo-side.png" alt="Synapse" className="h-8 object-contain" />
              </div>
              <p className="text-gray-600 text-sm leading-relaxed max-w-xs">
                The definitive AI learning platform for the next generation. Learn smarter, faster, and together.
              </p>
              <div className="flex items-center gap-4 mt-2">
                {[X, Camera, Disc, Globe].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-blue-600 hover:border-blue-600 transition-all shadow-sm">
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2">
              <h5 className="font-bold text-gray-900 mb-6 uppercase text-sm tracking-wider">Product</h5>
              <ul className="flex flex-col gap-4">
                {['Features', 'Pricing', 'Roadmaps', 'Mobile App'].map(item => (
                  <li key={item}><a href="#" className="text-gray-600 hover:text-blue-600 text-sm transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-2">
              <h5 className="font-bold text-gray-900 mb-6 uppercase text-sm tracking-wider">Resources</h5>
              <ul className="flex flex-col gap-4">
                {['Community', 'Help Center', 'Blog', 'API Docs'].map(item => (
                  <li key={item}><a href="#" className="text-gray-600 hover:text-purple-600 text-sm transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-4 bg-white/50 backdrop-blur-sm p-6 rounded-2xl border border-gray-200 shadow-lg">
              <h5 className="font-bold text-gray-900 mb-3 text-lg">Stay Updated</h5>
              <p className="text-gray-600 text-sm mb-6">Get learning tips and platform updates.</p>
              <form className="flex gap-2">
                <input type="email" placeholder="Enter your email" className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all" />
                <button type="submit" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:shadow-lg transition-all flex-shrink-0">
                  Subscribe
                </button>
              </form>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-gray-200 gap-4">
            <p className="text-gray-500 text-sm">© 2026 Synapse Learning. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="text-gray-500 hover:text-gray-900 text-sm transition-colors">Privacy Policy</a>
              <a href="#" className="text-gray-500 hover:text-gray-900 text-sm transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RoadmapsExplorer;
