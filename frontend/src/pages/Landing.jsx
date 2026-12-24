import React from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../config';
import { 
  Stethoscope, 
  Activity, 
  ShieldCheck, 
  Zap, 
  ArrowRight, 
  ChevronRight,
  TrendingUp,
  BrainCircuit,
  LayoutDashboard,
  Clock
} from 'lucide-react';

const FeatureCard = ({ icon, title, desc, delay }) => {
  const IconComponent = icon;
  return (
  <div 
    className="group p-8 rounded-3xl bg-white border border-slate-100 hover:border-primary-200 shadow-sm hover:shadow-xl hover:shadow-primary-100 transition-all duration-500 animate-in fade-in slide-in-from-bottom-8 fill-mode-both"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="w-14 h-14 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary-500 group-hover:text-white transition-all duration-500">
      <IconComponent size={28} />
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-primary-600 transition-colors">{title}</h3>
    <p className="text-slate-500 leading-relaxed group-hover:text-slate-600 transition-colors">
      {desc}
    </p>
  </div>
  );
};

const Landing = () => {
    const navigate = useNavigate();
    const [stats, setStats] = React.useState({ waitingCount: 0, avgWaitTime: 0, completedToday: 0 });

    React.useEffect(() => {
        fetch(`${API_BASE}/queue/stats`)
            .then(res => res.json())
            .then(data => setStats(data))
            .catch(err => console.error("Error fetching stats:", err));
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 overflow-x-hidden selection:bg-primary-100 selection:text-primary-700">
            {/* Header / Nav */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-white/20">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center space-x-3 group cursor-pointer">
                        <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center text-white shadow-lg shadow-primary-200 group-hover:rotate-12 transition-transform duration-300">
                            <Stethoscope size={24} />
                        </div>
                        <span className="text-2xl font-black text-slate-900 tracking-tight">HQMS<span className="text-primary-600">AI</span></span>
                    </div>

                    <div className="hidden md:flex items-center space-x-8 text-sm font-bold text-slate-600">
                        <a href="#features" className="hover:text-primary-600 transition-colors">Intelligence</a>
                        <a href="#stats" className="hover:text-primary-600 transition-colors">Performance</a>
                        <a href="#impact" className="hover:text-primary-600 transition-colors">Impact</a>
                        <button 
                            onClick={() => navigate('/login')}
                            className="px-6 py-2.5 bg-slate-900 text-white rounded-full hover:bg-primary-600 transition-all duration-300 shadow-xl shadow-slate-200 active:scale-95"
                        >
                            Sign In
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-40 pb-24 lg:pt-56 lg:pb-32 px-6">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary-200/20 blur-[120px] rounded-full -z-10 animate-pulse transition-opacity duration-1000"></div>
                
                <div className="max-w-7xl mx-auto">
                    <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
                        <div className="mb-16 lg:mb-0">
                            <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary-50 border border-primary-100 text-primary-700 text-xs font-black uppercase tracking-widest mb-8 animate-in fade-in slide-in-from-left duration-700">
                                <Zap size={14} className="mr-2 fill-primary-600" />
                                Next Generation Healthcare
                            </div>
                            
                            <h1 className="text-5xl lg:text-7xl font-black text-slate-900 mb-8 leading-[1.1] animate-in fade-in slide-in-from-bottom duration-700 delay-100">
                                AI-Driven Hospital <br/>
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-primary-400">Intelligence.</span>
                            </h1>
                            
                            <p className="text-xl text-slate-500 mb-10 leading-relaxed max-w-xl animate-in fade-in slide-in-from-bottom duration-700 delay-200">
                                Streamlining clinical workflows, optimizing patient flow with real-time AI triage, and empowering doctors with predictive diagnostics.
                            </p>
                            
                            <div className="flex flex-col sm:flex-row gap-4 animate-in fade-in slide-in-from-bottom duration-700 delay-300">
                                <button 
                                    onClick={() => navigate('/login')}
                                    className="px-8 py-5 bg-primary-600 text-white rounded-3xl font-black text-lg transition-all hover:bg-primary-700 hover:shadow-2xl hover:shadow-primary-200 active:scale-95 flex items-center justify-center group"
                                >
                                    Launch Interface
                                    <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                </button>
                                <button className="px-8 py-5 bg-white text-slate-700 border-2 border-slate-100 rounded-3xl font-black text-lg transition-all hover:bg-slate-50 active:scale-95">
                                    Watch Demo
                                </button>
                            </div>

                            <div className="mt-12 flex items-center space-x-6 text-slate-400 animate-in fade-in duration-1000 delay-500">
                                <div className="flex -space-x-3">
                                    {[1, 2, 3, 4].map((i) => (
                                        <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                                            <img src={`https://i.pravatar.cc/100?u=${i}`} alt="Avatar" />
                                        </div>
                                    ))}
                                </div>
                                <div className="text-sm font-bold">
                                    <span className="text-slate-900 font-black italic">50+ Hospitals</span> already using HQMS
                                </div>
                            </div>
                        </div>

                        {/* Interactive UI Mockup */}
                        <div className="relative animate-in fade-in zoom-in duration-1000 delay-300">
                            <div className="relative z-10 p-6 bg-white rounded-3xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-slate-100 backdrop-blur-sm">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex space-x-2">
                                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                                    </div>
                                    <Activity className="text-primary-500 animate-pulse" />
                                </div>
                                
                                <div className="space-y-4">
                                    <div className="h-4 w-1/3 bg-slate-100 rounded-full"></div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="h-24 rounded-2xl bg-gradient-to-br from-primary-50 to-white border border-primary-100 p-4">
                                            <div className="text-xs font-bold text-primary-600 mb-1">Avg Wait Time</div>
                                            <div className="text-2xl font-black text-slate-900">{stats.avgWaitTime || '--'} Min</div>
                                        </div>
                                        <div className="h-24 rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 p-4">
                                            <div className="text-xs font-bold text-emerald-600 mb-1">Queue Size</div>
                                            <div className="text-2xl font-black text-slate-900">{stats.waitingCount || 0} Active</div>
                                        </div>
                                    </div>
                                    <div className="h-32 rounded-2xl bg-slate-50 flex items-center justify-center p-4">
                                        <div className="text-center">
                                            <div className="text-5xl font-black text-primary-600 mb-2">{stats.completedToday > 0 ? stats.completedToday : '...'}</div>
                                            <div className="text-sm font-bold text-slate-400">Patients Treated Today</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Decorative pieces */}
                            <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary-500/10 rounded-full blur-3xl -z-10"></div>
                            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl -z-10"></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section id="features" className="py-24 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-blue-600 font-bold tracking-widest uppercase text-sm mb-4">Core Capabilities</h2>
                        <h3 className="text-4xl lg:text-5xl font-black text-slate-900">Modular Healthcare Ecosystem</h3>
                    </div>
                    
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <FeatureCard 
                            icon={BrainCircuit}
                            title="AI Triage System"
                            desc="Automatic patient prioritization based on vitals and symptoms using our proprietary ML models."
                            delay={100}
                        />
                        <FeatureCard 
                            icon={LayoutDashboard}
                            title="Unified Dashboard"
                            desc="One-stop interface for receptionist, doctors, and pharmacists to track patient journey seamlessly."
                            delay={200}
                        />
                        <FeatureCard 
                            icon={Activity}
                            title="Real-time Monitoring"
                            desc="Instant updates on bed availability, doctor slots and emergency cases nationwide."
                            delay={300}
                        />
                        <FeatureCard 
                            icon={TrendingUp}
                            title="Predictive Analytics"
                            desc="Forecast patient inflow and resource requirements to minimize wait times."
                            delay={400}
                        />
                        <FeatureCard 
                            icon={ShieldCheck}
                            title="EHR Security"
                            desc="Bank-grade encryption for patient records with role-based access control."
                            delay={500}
                        />
                        <FeatureCard 
                            icon={Clock}
                            title="Auto-Scheduling"
                            desc="Intelligent appointment booking that adapts to surgical overlaps and doctor shifts."
                            delay={600}
                        />
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 px-6">
                <div className="max-w-5xl mx-auto p-12 lg:p-20 bg-slate-900 rounded-[4rem] relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-600/20 to-transparent group-hover:opacity-100 transition-opacity"></div>
                    
                    <div className="relative z-10 text-center">
                        <h2 className="text-4xl lg:text-6xl font-black text-white mb-8">Ready to evolve?</h2>
                        <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto">
                            Join the fastest growing hospital management network and improve patient outcomes immediately.
                        </p>
                        <button 
                            onClick={() => navigate('/login')}
                            className="px-10 py-5 bg-white text-slate-900 rounded-3xl font-black text-lg hover:bg-primary-50 transition-all hover:scale-105 active:scale-95 flex items-center mx-auto"
                        >
                            Get Started Now
                            <ChevronRight size={22} className="ml-2" />
                        </button>
                    </div>
                </div>
            </section>

            <footer className="py-12 border-t border-slate-200 items-center justify-center">
                <div className="text-center font-bold text-slate-400 text-sm">
                   &copy; 2026 HQMS AI - The Intelligent Health OS.
                </div>
            </footer>
        </div>
    );
};

export default Landing;
