import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { 
  FilePlus, 
  Search, 
  ShieldCheck, 
  RefreshCw, 
  History, 
  BarChart3, 
  Mail, 
  MapPin, 
  Phone, 
  ChevronRight,
  ArrowRight,
  UserCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Landing = () => {
  const navigate = useNavigate();
  const { currentUser } = useContext(AppContext);

  // Contact Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [query, setQuery] = useState('');

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !query.trim()) {
      toast.error('Please fill in all contact fields.');
      return;
    }
    toast.success('Your query has been sent successfully! We will get back to you soon.');
    setFullName('');
    setEmail('');
    setQuery('');
  };

  const handleRegisterComplaint = () => {
    if (currentUser) {
      if (currentUser.role === 'Student') {
        navigate('/raise');
      } else {
        navigate('/');
      }
    } else {
      toast.success('Please register or log in as a student to raise a complaint.');
      navigate('/register');
    }
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-blue-100">
      
      {/* FIXED NAVIGATION BAR AT THE TOP */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs h-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex justify-between items-center">
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection('home')}>
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              C
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-slate-900 leading-none">
                Campus Portal
              </h1>
              <span className="text-[9px] font-bold text-blue-600 tracking-wider uppercase font-mono mt-0.5 block">
                Complaint Registry
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => scrollToSection('home')} 
              className="text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
            >
              Home
            </button>
            <button 
              onClick={() => scrollToSection('about')} 
              className="text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
            >
              About
            </button>
            <button 
              onClick={() => scrollToSection('features')} 
              className="text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
            >
              Features
            </button>
            <button 
              onClick={() => scrollToSection('how-it-works')} 
              className="text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
            >
              How It Works
            </button>
            <button 
              onClick={() => scrollToSection('contact')} 
              className="text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
            >
              Contact
            </button>
          </nav>

          {/* Login / Register Buttons */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <button
                onClick={() => navigate('/')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-1"
              >
                Go to Dashboard <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="text-slate-600 hover:text-slate-900 px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                >
                  Login
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="pt-28 pb-16 md:py-32 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            
            {/* Hero Left Content */}
            <div className="space-y-6">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
                Campus Complaint Portal
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-lg">
                Report campus issues quickly and track their resolution through a simple and transparent complaint management system.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={handleRegisterComplaint}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg text-sm font-bold transition-all shadow-xs cursor-pointer"
                >
                  Register Complaint
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 px-6 py-3 rounded-lg text-sm font-bold transition-all cursor-pointer"
                >
                  Login
                </button>
              </div>
            </div>

            {/* Hero Right Content: Clean, realistic campus illustration or photo */}
            <div className="flex justify-center">
              <div className="relative w-full max-w-md">
                <div className="absolute inset-0 bg-blue-100 rounded-2xl transform rotate-2 scale-102" />
                <img 
                  src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&auto=format&fit=crop&q=80" 
                  alt="College Campus" 
                  referrerPolicy="no-referrer"
                  className="relative z-10 w-full h-64 md:h-80 object-cover rounded-2xl border border-slate-200 shadow-sm"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-white border-b border-slate-200">
        <div className="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-[36px] font-bold text-slate-900 mb-8 leading-tight">
            About the Portal
          </h2>
          <div className="text-[17px] leading-[1.8] font-normal text-[#4B5563] space-y-6">
            <p>
              Campus Complaint Portal is a simple web application that allows students to report maintenance issues across the campus.
            </p>
            <p>
              Students can submit complaints related to electrical, plumbing, furniture, Wi-Fi, cleanliness, and other facilities. The maintenance staff updates the complaint status, while administrators monitor and manage the entire process.
            </p>
            <p>
              The portal ensures that campus issues are reported, tracked, and resolved in a transparent and organized manner.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 md:py-24 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-2">
            <span className="text-[10px] font-bold font-mono text-blue-600 uppercase tracking-wider block">
              Key Features
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Platform Capabilities
            </h2>
            <p className="text-xs text-slate-500">Everything required to resolve campus utilities issues promptly.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="p-6 border border-slate-200 rounded-xl bg-slate-50 hover:bg-white transition-all space-y-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                <FilePlus className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Raise Complaint</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Easily lodge complaints with category tags, room numbers, descriptions, and facility photos.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 border border-slate-200 rounded-xl bg-slate-50 hover:bg-white transition-all space-y-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Complaint Tracking</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Track status updates and watch the progress of your complaint in real time.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 border border-slate-200 rounded-xl bg-slate-50 hover:bg-white transition-all space-y-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Role-Based Access</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Separate portals for students to submit, staff to resolve, and admins to oversee.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 border border-slate-200 rounded-xl bg-slate-50 hover:bg-white transition-all space-y-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Maintenance Updates</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Receive descriptive log updates from assigned technicians regarding physical repair activities.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 border border-slate-200 rounded-xl bg-slate-50 hover:bg-white transition-all space-y-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                <History className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Complaint History</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Access a persistent history of all previously filed complaints.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 border border-slate-200 rounded-xl bg-slate-50 hover:bg-white transition-all space-y-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Reports & Analytics</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Overview dashboards for admins showing resolution performance metrics and active staff workloads.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 md:py-24 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-2">
            <span className="text-[10px] font-bold font-mono text-blue-600 uppercase tracking-wider block">
              Workflow
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              How It Works
            </h2>
            <p className="text-xs text-slate-500">Our simple 4-step process ensures transparency and responsiveness.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            
            {/* Step 1 */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 text-center relative space-y-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center mx-auto">
                1
              </div>
              <h3 className="text-sm font-bold text-slate-900">Student</h3>
              <p className="text-[11px] text-slate-500">Access student workspace upon quick login.</p>
            </div>

            {/* Arrow/Separator */}
            <div className="hidden md:flex justify-center text-slate-400">
              <ChevronRight className="w-6 h-6" />
            </div>

            {/* Step 2 */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 text-center relative space-y-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center mx-auto">
                2
              </div>
              <h3 className="text-sm font-bold text-slate-900">Submit Complaint</h3>
              <p className="text-[11px] text-slate-500">Lodge requests tagging specific campus zones and assets.</p>
            </div>

            {/* Arrow/Separator */}
            <div className="hidden md:flex justify-center text-slate-400">
              <ChevronRight className="w-6 h-6" />
            </div>

            {/* Step 3 */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 text-center relative space-y-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center mx-auto">
                3
              </div>
              <h3 className="text-sm font-bold text-slate-900">Admin Assigns</h3>
              <p className="text-[11px] text-slate-500">Administrators match complaints with skilled specialists.</p>
            </div>

            {/* Arrow/Separator */}
            <div className="hidden md:flex justify-center text-slate-400">
              <ChevronRight className="w-6 h-6" />
            </div>

            {/* Step 4 */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 text-center relative space-y-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center mx-auto">
                4
              </div>
              <h3 className="text-sm font-bold text-slate-900">Maintenance Resolves</h3>
              <p className="text-[11px] text-slate-500">Staff executes repair works and updates logging states.</p>
            </div>

          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 md:py-24 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-2">
            <span className="text-[10px] font-bold font-mono text-blue-600 uppercase tracking-wider block">
              Support Center
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Get in Touch
            </h2>
            <p className="text-xs text-slate-500">Need assistance or have questions regarding infrastructure repairs?</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
            
            {/* Contact Form */}
            <div className="bg-slate-50 p-6 md:p-8 rounded-xl border border-slate-200">
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Priya Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    placeholder="E.g. priya@campus.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Query</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe your question or feedback..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  Send Query
                </button>
              </form>
            </div>

            {/* Contact Info Sidebar */}
            <div className="space-y-6 md:pt-4">
              <h3 className="text-sm font-bold text-slate-800">Support Information</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Our campus utility administrators are on duty Monday through Friday from 9:00 AM to 5:00 PM to assign and handle urgent maintenance complaints.
              </p>

              <div className="space-y-4">
                
                {/* Email */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-100">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold font-mono text-slate-400 uppercase">Email Address</span>
                    <a href="mailto:support@campusportal.in" className="text-xs font-semibold text-slate-800 hover:underline">
                      support@campusportal.in
                    </a>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-100">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold font-mono text-slate-400 uppercase">Office Location</span>
                    <span className="text-xs font-semibold text-slate-800">
                      Warangal, Telangana
                    </span>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-100">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold font-mono text-slate-400 uppercase">Phone Number</span>
                    <a href="tel:+919876543210" className="text-xs font-semibold text-slate-800 hover:underline">
                      +91 98765 43210
                    </a>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Landing Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-slate-150 pb-6">
            
            {/* Branding */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection('home')}>
              <div className="w-7 h-7 rounded bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                C
              </div>
              <span className="text-xs font-extrabold text-slate-900 uppercase tracking-tight">
                Campus Complaint Portal
              </span>
            </div>

            {/* Quick Links */}
            <div className="flex flex-wrap justify-center gap-5 text-xs font-semibold text-slate-500">
              <button onClick={() => scrollToSection('home')} className="hover:text-blue-600 transition-colors">Home</button>
              <button onClick={() => scrollToSection('features')} className="hover:text-blue-600 transition-colors">Features</button>
              <button onClick={() => scrollToSection('about')} className="hover:text-blue-600 transition-colors">About</button>
              <button onClick={() => scrollToSection('contact')} className="hover:text-blue-600 transition-colors">Contact</button>
              <button onClick={() => navigate('/login')} className="hover:text-blue-600 transition-colors">Login</button>
              <button onClick={() => navigate('/register')} className="hover:text-blue-600 transition-colors">Register</button>
            </div>

          </div>

          {/* Bottom attribution */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-400 font-medium">
            <p>&copy; 2026 Campus Complaint Portal</p>
          </div>

        </div>
      </footer>

    </div>
  );
};
