import { useState } from "react";
import { Mail, ShieldCheck, ShieldAlert, AlertCircle, Eye, CornerDownRight, Check, HelpCircle } from "lucide-react";
import { PhishingTemplate } from "../types";

const PHISHING_TEMPLATES: PhishingTemplate[] = [
  {
    id: "temp_1",
    title: "🔒 Urgent Bank Notification",
    senderName: "Chase Bank Security Alert",
    senderEmail: "alerts@chase-security-update-portal.com",
    subject: "URGENT: Suspicious Login Detected - Action Required!",
    body: `Dear Valued Chase Customer,

We detected a suspicious login attempt to your banking dashboard from an IP address in Berlin, Germany.

To secure your funds, you MUST verify your identity and confirm your account details within 24 hours, or your online banking access will be permanently suspended for fraud prevention.

Please click the secure link below to login and unlock your account immediately:

👉 https://chase.online-security-validation.com/login

Thank you,
Chase Customer Protection Division`,
    isPhishing: true,
    redFlags: [
      "Fake domain name in sender's email ('chase-security-update-portal.com' is NOT chase.com)",
      "High, artificial urgency demanding action within 24 hours under threat of suspension",
      "Suspicious link destination domain ('online-security-validation.com' instead of official 'chase.com')",
      "Generic salutation ('Dear Valued Chase Customer' instead of your personal name)"
    ],
    explanation: "This is a classic 'Credential Harvesting' phishing campaign. Banks already have your details and will never demand you login via links in unexpected emails to prevent 'suspension'. Always navigate to chase.com directly in your browser."
  },
  {
    id: "temp_2",
    title: "🎥 Streaming Subscription Issue",
    senderName: "Netflix Billing Support",
    senderEmail: "support@netflix.com",
    subject: "Your Membership is on Hold - Update Payment Method",
    body: `Hi customer,

We were unable to process your monthly subscription payment for this billing cycle. As a result, your Netflix streaming services have been put on temporary hold.

To continue watching your favorite movies and series, please update your billing details.

To update, please visit your account dashboard settings directly at https://www.netflix.com/youraccount or click the button below to update inside your app.

Best regards,
The Netflix Team`,
    isPhishing: false,
    redFlags: [],
    explanation: "This is a standard transactional email. It mentions the billing issue, but critically, it instructs you to visit the official website address 'https://www.netflix.com/youraccount' or update inside the official application rather than directing you to an external unverified tracking URL."
  },
  {
    id: "temp_3",
    title: "📦 Parcel Delivery Hold",
    senderName: "FedEx Express Delivery",
    senderEmail: "notification-system-883@fedex-shipping-agent.xyz",
    subject: "Delivery status: Package on hold at regional depot",
    body: `Hello,

Your package with tracking ID #99281-A could not be delivered on June 28 due to an incorrect delivery address zip code.

To reschedule delivery to your home or office, a nominal processing fee of $1.50 is required.

Please click the link below to confirm your zip code and pay the delivery charge immediately so we can release your parcel:

👉 http://redelivery-fedex-shipping-update.top/agent/992

If unclaimed within 48 hours, the parcel will be returned to the sender.`,
    isPhishing: true,
    redFlags: [
      "Suspicious sender domain ending in '.xyz' rather than 'fedex.com'",
      "Asking for money ($1.50) to unlock a scheduled delivery",
      "Non-secure HTTP hyperlink directing to a '.top' domain",
      "Artificial 48-hour deadline warning"
    ],
    explanation: "This is a 'Smishing/Phishing' delivery scam. Attackers rely on the fact that millions of people are constantly expecting packages. FedEx, UPS, or national postal offices will never request you pay random credit card fees online to fix delivery addresses."
  }
];

export default function PhishingSimulator() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedDecision, setSelectedDecision] = useState<boolean | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [drillScore, setDrillScore] = useState({ correct: 0, total: 0 });

  const activeTemplate = PHISHING_TEMPLATES[currentIdx];

  const handleDecision = (decision: boolean) => {
    if (selectedDecision !== null) return;
    setSelectedDecision(decision);

    const isCorrect = decision === activeTemplate.isPhishing;
    if (isCorrect) {
      setDrillScore(prev => ({ ...prev, correct: prev.correct + 1, total: prev.total + 1 }));
    } else {
      setDrillScore(prev => ({ ...prev, total: prev.total + 1 }));
    }
  };

  const handleNext = () => {
    setSelectedDecision(null);
    setShowAnalysis(false);
    setCurrentIdx((prev) => (prev + 1) % PHISHING_TEMPLATES.length);
  };

  return (
    <div className="bg-cyber-card border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden" id="phishing-simulator-container">
      {/* Background neon lines */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-green-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6" id="phishing-header">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-950/80 border border-green-800/50 rounded-xl text-cyber-green">
            <Mail className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-white tracking-tight">Email Threat Sandbox</h3>
            <p className="text-xs text-slate-400 font-mono">Spot Phishing Attack Drills</p>
          </div>
        </div>

        <div className="text-xs font-mono px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-cyber-green">
          Drill Score: {drillScore.correct} / {drillScore.total}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="phishing-grid">
        {/* Email mock representation */}
        <div className="lg:col-span-7 space-y-4" id="email-mock-pane">
          <div className="bg-slate-950 rounded-xl border border-slate-850 overflow-hidden shadow-inner flex flex-col h-full">
            {/* Header parameters */}
            <div className="bg-slate-900/60 p-4 border-b border-slate-900 space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between text-slate-500">
                <span>📩 Mail Reader v1.0</span>
                <span className="text-[10px]">Secure Sandbox Mode</span>
              </div>
              <div className="flex flex-col gap-1.5 pt-1">
                <div className="flex items-start">
                  <span className="w-12 text-slate-500 select-none shrink-0">From:</span>
                  <span className="text-slate-300 font-medium truncate">
                    {activeTemplate.senderName} <code className="text-cyan-400 bg-slate-900 px-1.5 py-0.5 rounded text-[10px] ml-1">{`<${activeTemplate.senderEmail}>`}</code>
                  </span>
                </div>
                <div className="flex items-start">
                  <span className="w-12 text-slate-500 select-none shrink-0">To:</span>
                  <span className="text-slate-300">security-student@academy.cyberguard</span>
                </div>
                <div className="flex items-start">
                  <span className="w-12 text-slate-500 select-none shrink-0">Subject:</span>
                  <span className="text-amber-300 font-bold tracking-tight">{activeTemplate.subject}</span>
                </div>
              </div>
            </div>

            {/* Email Body */}
            <div className="p-4 md:p-6 text-sm text-slate-300 leading-relaxed font-sans whitespace-pre-line bg-slate-950 min-h-[220px]">
              {activeTemplate.body}
            </div>
          </div>
        </div>

        {/* User Choice & Decision Panel */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4" id="phishing-actions-pane">
          <div className="space-y-4">
            <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl">
              <h4 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-1">🔍 Sandbox Instructions</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Inspect the email headers (sender address, domains) and the contents carefully. Decide if this is a legitimate communication or a malicious Phishing attempt.
              </p>
            </div>

            {selectedDecision === null ? (
              <div className="grid grid-cols-2 gap-3" id="decision-buttons">
                <button
                  onClick={() => handleDecision(true)}
                  className="p-4 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-500/20 hover:border-rose-500/50 rounded-xl transition-all text-center cursor-pointer flex flex-col items-center gap-2 group"
                >
                  <ShieldAlert className="w-8 h-8 text-rose-500 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-mono uppercase tracking-wider text-rose-400 font-bold">Phishing Link / Threat</span>
                </button>

                <button
                  onClick={() => handleDecision(false)}
                  className="p-4 bg-emerald-950/20 hover:bg-emerald-950/40 border border-emerald-500/20 hover:border-emerald-500/50 rounded-xl transition-all text-center cursor-pointer flex flex-col items-center gap-2 group"
                >
                  <ShieldCheck className="w-8 h-8 text-emerald-500 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold">Legitimate / Safe</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4" id="feedback-panel">
                {/* Result Indicator */}
                <div className={`p-4 rounded-xl border flex items-start gap-3 animate-fade-in ${
                  selectedDecision === activeTemplate.isPhishing
                    ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-300"
                    : "bg-rose-950/20 border-rose-500/40 text-rose-300"
                }`}>
                  {selectedDecision === activeTemplate.isPhishing ? (
                    <ShieldCheck className="w-6 h-6 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h5 className="font-mono text-xs uppercase tracking-wider font-bold">
                      {selectedDecision === activeTemplate.isPhishing ? "Correct Assessment! ✓" : "Assessment Failed ❌"}
                    </h5>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {activeTemplate.isPhishing
                        ? "This email is indeed a malicious phishing attempt designed to compromise credentials."
                        : "This is a legitimate informational email."}
                    </p>
                  </div>
                </div>

                {/* Show analysis action */}
                {!showAnalysis && activeTemplate.isPhishing && (
                  <button
                    onClick={() => setShowAnalysis(true)}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-xs text-cyan-400 border border-cyan-500/10 hover:border-cyan-500/30 font-mono uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Reveal Phishing Red Flags</span>
                  </button>
                )}
              </div>
            )}

            {/* Red Flags highlighted */}
            {showAnalysis && activeTemplate.isPhishing && (
              <div className="p-4 bg-slate-950/80 border border-slate-900 rounded-xl space-y-2 animate-fade-in" id="red-flags-list">
                <span className="text-xs font-mono text-rose-400 uppercase tracking-widest block pb-1 border-b border-slate-900">🚨 Critical Red Flags Found:</span>
                <div className="space-y-1.5 text-xs text-slate-300">
                  {activeTemplate.redFlags.map((flag, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <CornerDownRight className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <span>{flag}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* General explanation */}
            {selectedDecision !== null && (
              <div className="p-4 bg-slate-900/40 border border-slate-850 rounded-xl text-xs text-slate-300 leading-relaxed" id="sandbox-advisory">
                <h5 className="font-mono text-cyan-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Defensive Summary</span>
                </h5>
                {activeTemplate.explanation}
              </div>
            )}
          </div>

          {selectedDecision !== null && (
            <button
              onClick={handleNext}
              className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-xs font-mono uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-cyan-500/10 cursor-pointer"
              id="next-sandbox-btn"
            >
              Next Sandbox Threat
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
