import { useState } from "react";
import { Shield, Award, Mail, KeyRound, Database, ArrowRight, CornerRightDown, AlertTriangle, ShieldAlert, Heart, Terminal, Users, CheckCircle2, Bookmark, ShieldCheck } from "lucide-react";
import Quiz from "./components/Quiz";
import PhishingSimulator from "./components/PhishingSimulator";
import PasswordChecker from "./components/PasswordChecker";
import AdminConsole from "./components/AdminConsole";
import Chatbot from "./components/Chatbot";

export default function App() {
  const [activeTab, setActiveTab] = useState<"home" | "quiz" | "phishing" | "password" | "admin">("home");

  return (
    <div className="min-h-screen bg-cyber-dark text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-white" id="main-app-container">
      {/* Visual background atmospheric elements */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-500/[0.03] rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-purple-500/[0.02] rounded-full blur-3xl pointer-events-none" />

      {/* Cyber Security Banner / Top Header */}
      <header className="sticky top-0 z-40 bg-cyber-dark/80 backdrop-blur-md border-b border-slate-900" id="global-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3" id="brand-identity">
            <div className="w-10 h-10 bg-cyan-950/80 border border-cyan-500/40 rounded-xl flex items-center justify-center text-cyber-blue shadow-lg shadow-cyan-500/10 animate-pulse-slow">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-xl text-white tracking-wider">CYBERGUARD</span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded">AI</span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">Intelligent Security Awareness Platform</p>
            </div>
          </div>

          {/* Tab Navigation Menu */}
          <nav className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-slate-900" id="main-navigation">
            <button
              onClick={() => setActiveTab("home")}
              className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                activeTab === "home"
                  ? "bg-gradient-to-r from-cyan-500/15 to-blue-500/15 text-cyber-blue border border-cyan-500/20"
                  : "text-slate-400 hover:text-white border border-transparent"
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("quiz")}
              className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                activeTab === "quiz"
                  ? "bg-gradient-to-r from-cyan-500/15 to-blue-500/15 text-cyber-blue border border-cyan-500/20"
                  : "text-slate-400 hover:text-white border border-transparent"
              }`}
            >
              Academy
            </button>
            <button
              onClick={() => setActiveTab("phishing")}
              className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                activeTab === "phishing"
                  ? "bg-gradient-to-r from-cyan-500/15 to-blue-500/15 text-cyber-blue border border-cyan-500/20"
                  : "text-slate-400 hover:text-white border border-transparent"
              }`}
            >
              Sandbox
            </button>
            <button
              onClick={() => setActiveTab("password")}
              className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                activeTab === "password"
                  ? "bg-gradient-to-r from-cyan-500/15 to-blue-500/15 text-cyber-blue border border-cyan-500/20"
                  : "text-slate-400 hover:text-white border border-transparent"
              }`}
            >
              Scanner
            </button>
            <button
              onClick={() => setActiveTab("admin")}
              className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                activeTab === "admin"
                  ? "bg-gradient-to-r from-cyan-500/15 to-blue-500/15 text-cyber-blue border border-cyan-500/20"
                  : "text-slate-400 hover:text-white border border-transparent"
              }`}
            >
              Logs
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-10" id="main-content">
        
        {/* TAB 1: HOME/OVERVIEW DASHBOARD */}
        {activeTab === "home" && (
          <div className="space-y-10 animate-fade-in" id="home-view">
            
            {/* Visual Hero Intro Panel */}
            <div className="bg-gradient-to-br from-slate-950 to-cyber-card border border-slate-900 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
              {/* Radial decor */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/[0.04] rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-green-500/[0.02] rounded-full blur-3xl pointer-events-none" />
              
              <div className="space-y-6 max-w-2xl" id="hero-pitch">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-950/60 border border-cyan-800/40 text-cyber-blue text-xs font-mono rounded-full uppercase tracking-wider">
                  <Terminal className="w-3.5 h-3.5 animate-pulse" />
                  <span>Interactive Threat Intelligence Simulator</span>
                </div>

                <h1 className="font-display font-black text-3xl md:text-5xl text-white leading-tight tracking-tight">
                  Defend your digital assets with <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">CyberGuard AI</span>
                </h1>

                <p className="text-slate-350 text-sm md:text-base leading-relaxed">
                  Welcome to CyberGuard AI, the professional cybersecurity training platform. Learn to spot phishing scams, evaluate password vulnerabilities, take Academy defensive drills, and interact with our AI-powered threat analysis chatbot.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => setActiveTab("quiz")}
                    className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-xs font-mono uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-cyan-500/10 flex items-center gap-2 cursor-pointer"
                  >
                    <span>Launch Academy Drill</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveTab("phishing")}
                    className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 text-xs font-mono uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Inspect Sandbox</span>
                  </button>
                </div>
              </div>

              {/* Graphical Hero Shield Asset */}
              <div className="relative flex-shrink-0" id="hero-graphic">
                <div className="w-48 h-48 rounded-3xl bg-gradient-to-tr from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 flex items-center justify-center relative animate-pulse-slow">
                  <Shield className="w-24 h-24 text-cyber-blue opacity-80" />
                  {/* Decorative orbital markers */}
                  <div className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-cyan-400" />
                  <div className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-cyan-400" />
                  <div className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-cyan-400" />
                  <div className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-cyan-400" />
                </div>
              </div>
            </div>

            {/* Quick Action Threat Response Advisory Panel (Emergency response from config/plan) */}
            <div className="bg-rose-950/10 border border-rose-500/20 rounded-2xl p-6 md:p-8 space-y-4" id="emergency-advisory-panel">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-rose-950/40 border border-rose-800/40 rounded-xl text-rose-400 animate-pulse">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display font-bold text-lg text-white">🚨 Have You Been Hacked? Emergency Checklist</h3>
                  <p className="text-slate-300 text-xs md:text-sm">
                    If you suspect that one of your social media profiles, email addresses, or banking tools has been compromised, take these corrective measures immediately.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs font-mono text-slate-350" id="emergency-checklist-grid">
                <div className="bg-slate-950/50 p-4 border border-slate-900 rounded-xl space-y-1">
                  <span className="text-rose-400 font-bold block uppercase tracking-wider">1. Network Isolate</span>
                  <p className="font-sans text-[11px] leading-relaxed">Disconnect your infected laptop, PC, or mobile device from the Wi-Fi and mobile data connections instantly to contain malware transmission.</p>
                </div>
                <div className="bg-slate-950/50 p-4 border border-slate-900 rounded-xl space-y-1">
                  <span className="text-rose-400 font-bold block uppercase tracking-wider">2. Account Password Reset</span>
                  <p className="font-sans text-[11px] leading-relaxed">Update the passwords for the compromised services AND your primary recovery email account using another secure, non-compromised device.</p>
                </div>
                <div className="bg-slate-950/50 p-4 border border-slate-900 rounded-xl space-y-1">
                  <span className="text-rose-400 font-bold block uppercase tracking-wider">3. Terminate active sessions</span>
                  <p className="font-sans text-[11px] leading-relaxed">Access account security settings, select 'Active Logins', and choose 'Force Log out of all other sessions' to kick out malicious actors.</p>
                </div>
              </div>
            </div>

            {/* Core Features Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="features-bento-grid">
              
              {/* Card 1: Academy Quiz Drill */}
              <div className="bg-cyber-card border border-slate-900 rounded-2xl p-6 space-y-4 hover:border-slate-800 transition-colors flex flex-col justify-between" id="feature-card-academy">
                <div className="space-y-3">
                  <div className="w-10 h-10 bg-cyan-950/60 border border-cyan-800/40 rounded-xl flex items-center justify-center text-cyber-blue">
                    <Award className="w-5 h-5" />
                  </div>
                  <h4 className="font-display font-bold text-white text-base tracking-tight">CyberGuard Academy Quiz</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Test your defense knowledge against malware, credential stuffing, phishing, public Wi-Fi intercepts, and social engineering drills.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("quiz")}
                  className="text-xs font-mono text-cyber-blue hover:text-cyan-300 font-semibold flex items-center gap-1.5 cursor-pointer pt-2 group"
                >
                  <span>Launch Academy</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Card 2: Email Sandbox */}
              <div className="bg-cyber-card border border-slate-900 rounded-2xl p-6 space-y-4 hover:border-slate-800 transition-colors flex flex-col justify-between" id="feature-card-sandbox">
                <div className="space-y-3">
                  <div className="w-10 h-10 bg-green-950/60 border border-green-800/40 rounded-xl flex items-center justify-center text-cyber-green">
                    <Mail className="w-5 h-5" />
                  </div>
                  <h4 className="font-display font-bold text-white text-base tracking-tight">Email Threat Sandbox</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Examine simulated emails. Spot domains, fake bank alerts, artificial urgency factors, and highlight real-world phishing threat vectors.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("phishing")}
                  className="text-xs font-mono text-cyber-green hover:text-green-300 font-semibold flex items-center gap-1.5 cursor-pointer pt-2 group"
                >
                  <span>Launch Sandbox</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Card 3: Vulnerability Scanner */}
              <div className="bg-cyber-card border border-slate-900 rounded-2xl p-6 space-y-4 hover:border-slate-800 transition-colors flex flex-col justify-between" id="feature-card-scanner">
                <div className="space-y-3">
                  <div className="w-10 h-10 bg-purple-950/60 border border-purple-800/40 rounded-xl flex items-center justify-center text-cyber-purple">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <h4 className="font-display font-bold text-white text-base tracking-tight">Vulnerability Scanner</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Analyze your passphrases against entropy scores, check specific uppercase/numeric criteria, and generate military grade crypto keys.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("password")}
                  className="text-xs font-mono text-cyber-purple hover:text-purple-300 font-semibold flex items-center gap-1.5 cursor-pointer pt-2 group"
                >
                  <span>Launch Scanner</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* Educational Section: Tamil Language Support */}
            <div className="bg-slate-950/60 border border-slate-900 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6" id="tamil-info-banner">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-cyan-400 rounded-full" />
                  <h4 className="font-display font-bold text-white text-base tracking-tight">இருமொழி ஆதரவு (Bilingual Support Mode)</h4>
                </div>
                <p className="text-slate-350 text-xs leading-relaxed max-w-3xl">
                  CyberGuard AI supports Tamil translation modes! Switch the language mode inside the floating chatbot panel to receive cybersecurity guidance, tips, definitions, and official advisories translated into elegant Tamil script.
                </p>
              </div>
              <div className="text-xs font-mono px-4 py-2 bg-cyan-950/40 border border-cyan-800/20 text-cyan-400 rounded-xl whitespace-nowrap shrink-0">
                🌐 தமிழ் மொழி ஆதரவு உண்டு
              </div>
            </div>

            {/* Platform statistics footer */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="stats-grid">
              <div className="bg-slate-950/30 p-4 border border-slate-900/60 rounded-xl text-center">
                <Users className="w-5 h-5 text-slate-500 mx-auto mb-1.5" />
                <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider">Standard Framework</span>
                <span className="text-sm font-bold font-mono text-white mt-0.5 block">College Project Spec</span>
              </div>
              <div className="bg-slate-950/30 p-4 border border-slate-900/60 rounded-xl text-center">
                <ShieldCheck className="w-5 h-5 text-emerald-500/80 mx-auto mb-1.5" />
                <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider">AI Security Agent</span>
                <span className="text-sm font-bold font-mono text-white mt-0.5 block">Gemini 3.5 Flash</span>
              </div>
              <div className="bg-slate-950/30 p-4 border border-slate-900/60 rounded-xl text-center">
                <Bookmark className="w-5 h-5 text-slate-500 mx-auto mb-1.5" />
                <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider">Emergency Commands</span>
                <span className="text-sm font-bold font-mono text-white mt-0.5 block">Fast Detection</span>
              </div>
              <div className="bg-slate-950/30 p-4 border border-slate-900/60 rounded-xl text-center">
                <Database className="w-5 h-5 text-purple-500/80 mx-auto mb-1.5" />
                <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider">Persistent Logs</span>
                <span className="text-sm font-bold font-mono text-white mt-0.5 block">JSON/FS Database</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ACADEMY DEFENSIVE QUIZ */}
        {activeTab === "quiz" && (
          <div className="max-w-3xl mx-auto space-y-6 animate-fade-in" id="quiz-view">
            <div className="text-center space-y-2 mb-2">
              <h2 className="font-display font-extrabold text-2xl md:text-3xl text-white tracking-tight">CyberGuard Training Academy</h2>
              <p className="text-slate-400 text-xs md:text-sm max-w-lg mx-auto">
                Sharpen your threat detection reflexes. Complete our curated cybersecurity scenarios and analyze key threat strategies.
              </p>
            </div>
            <Quiz />
          </div>
        )}

        {/* TAB 3: THREAT SANDBOX SIMULATOR */}
        {activeTab === "phishing" && (
          <div className="space-y-6 animate-fade-in" id="phishing-view">
            <div className="text-center space-y-2 mb-2">
              <h2 className="font-display font-extrabold text-2xl md:text-3xl text-white tracking-tight">Email Phishing Sandbox</h2>
              <p className="text-slate-400 text-xs md:text-sm max-w-lg mx-auto">
                Analyze active mock phishing communications in a secure simulated sandbox. Spot forged headers, fake domains, and threat triggers.
              </p>
            </div>
            <PhishingSimulator />
          </div>
        )}

        {/* TAB 4: VULNERABILITY PASSWORD SCANNER */}
        {activeTab === "password" && (
          <div className="max-w-3xl mx-auto space-y-6 animate-fade-in" id="password-view">
            <div className="text-center space-y-2 mb-2">
              <h2 className="font-display font-extrabold text-2xl md:text-3xl text-white tracking-tight">Vulnerability Password Auditing</h2>
              <p className="text-slate-400 text-xs md:text-sm max-w-lg mx-auto">
                Audit key credentials against strength metrics and automatically generate un-crackable military grade security passphrases.
              </p>
            </div>
            <PasswordChecker />
          </div>
        )}

        {/* TAB 5: ADMIN DATABASE CONSOLE */}
        {activeTab === "admin" && (
          <div className="max-w-4xl mx-auto space-y-6 animate-fade-in" id="admin-view">
            <div className="text-center space-y-2 mb-2">
              <h2 className="font-display font-extrabold text-2xl md:text-3xl text-white tracking-tight">Durable Database Logs Panel</h2>
              <p className="text-slate-400 text-xs md:text-sm max-w-lg mx-auto">
                Review stored session logs, feedback registrations, and diagnostic database tables stored securely on the Node.js container server.
              </p>
            </div>
            <AdminConsole />
          </div>
        )}
      </main>

      {/* Floating Chatbot Component Launcher */}
      <Chatbot />

      {/* Modern Cyber Footer */}
      <footer className="bg-slate-950/60 border-t border-slate-900 py-8 mt-auto" id="global-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyber-blue" />
            <span>© 2026 CyberGuard AI. Defensive Security Awareness Suite.</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-cyan-500/80">Gemini 3.5 Flash Active</span>
            <span>•</span>
            <span className="text-emerald-500/80">File Database Connected</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
