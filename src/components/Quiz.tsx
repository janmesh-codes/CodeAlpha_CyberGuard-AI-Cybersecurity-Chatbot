import { useState } from "react";
import { CheckCircle2, XCircle, Award, RotateCcw, ShieldCheck, ChevronRight, HelpCircle } from "lucide-react";
import { QuizQuestion } from "../types";

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "You receive an urgent email from 'Netflix Support' claiming your subscription is suspended due to billing issues, with a link to login and update your credit card. What should you check first?",
    options: [
      "Click the link immediately to prevent cancellation of your favorite show.",
      "Inspect the sender's actual email address domain and hover over the link to verify its target domain.",
      "Reply to the email with your credit card number to bypass the link.",
      "Delete your Netflix account altogether."
    ],
    correctIndex: 1,
    explanation: "Legitimate emails from organizations will never have suspicious domains (like netflix-update-billing.com) or ask you to input credentials on unverified third-party pages. Checking actual sender headers and link destinations is the primary defense against phishing."
  },
  {
    id: 2,
    question: "Why is reusing the exact same strong password across multiple websites considered a high-risk security threat?",
    options: [
      "It is perfectly fine if the password is very long with special characters.",
      "Websites will detect duplicate passwords and suspend your account.",
      "If one website experiences a security breach, hackers will use your leaked password to access your other accounts (Credential Stuffing).",
      "It makes it harder for you to remember your login information."
    ],
    correctIndex: 2,
    explanation: "Hackers run automated 'Credential Stuffing' scripts that test leaked email/password pairs across hundreds of top websites (banks, social media, shopping). A single compromise cascade-breaches all your accounts."
  },
  {
    id: 3,
    question: "You are at a local coffee shop and need to access your online banking account over their free open Wi-Fi. What is the safest approach?",
    options: [
      "Access it directly since banking websites are always 100% secure.",
      "Turn off your firewall so the signal is stronger.",
      "Connect to a secure Virtual Private Network (VPN) before logging in, or use your mobile device's cellular data connection instead.",
      "Ask other coffee shop customers if they think the network is safe."
    ],
    correctIndex: 3,
    explanation: "Open, unencrypted Wi-Fi hotspots can be intercepted easily. Attackers can perform 'Man-in-the-Middle' (MitM) attacks or host fake hotspots to sniff passwords. A VPN encrypts your traffic in transit, while cellular data is inherently much safer."
  },
  {
    id: 4,
    question: "You turn on your computer and see a full-screen lock message saying your files are encrypted and you must pay $500 in Bitcoin to regain access. What has happened and what is the best first step?",
    options: [
      "This is a standard system update message; pay the $500 immediately to get your files.",
      "You have been infected by Ransomware. Disconnect the computer from the network/Wi-Fi immediately to prevent it from spreading, and restore your files from an offline backup.",
      "Email the hacker to ask for a discount.",
      "Leave the computer on and connected to let the encryptor finish."
    ],
    correctIndex: 1,
    explanation: "This is a classic Ransomware attack. Isolating the infected system immediately blocks the ransomware from scanning your local network and encrypting shared drives. Paying the ransom is strongly discouraged as it funds cybercrime and offers no guarantee of decryption."
  },
  {
    id: 5,
    question: "What is Multi-Factor Authentication (MFA/2FA) and why is it highly recommended?",
    options: [
      "A method that requires you to answer 10 personal security questions every time.",
      "A security mechanism that requires multiple passwords for a single account.",
      "An extra layer of defense requiring a password PLUS a secondary verification (like an authenticator app code or security key), blocking attacks even if hackers steal your password.",
      "A system that only lets you log in from one computer."
    ],
    correctIndex: 2,
    explanation: "Multi-Factor Authentication (MFA) is one of the most effective security configurations. Even if a hacker successfully steals or guesses your password, they cannot gain entry without access to your physical secondary factor (phone, authenticator token)."
  },
  {
    id: 6,
    question: "Your operating system prompts you to install a critical security update. What is the safest action?",
    options: [
      "Postpone the update indefinitely to avoid changing your current settings.",
      "Install it as soon as possible, as these updates patch active security bugs (vulnerabilities) that hackers use to exploit computers.",
      "Delete the update files manually to free up disk space.",
      "Wait 6 months to make sure the update doesn't have bugs."
    ],
    correctIndex: 1,
    explanation: "Software vendors release security patches to close newly discovered entry points (vulnerabilities). Delaying updates leaves your system exposed to zero-day exploits and automated network worms."
  }
];

export default function Quiz() {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [history, setHistory] = useState<{ questionIdx: number; userSelection: number; isCorrect: boolean }[]>([]);

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];

  const handleOptionClick = (idx: number) => {
    if (isAnswered) return;
    setSelectedAns(idx);
  };

  const handleVerify = () => {
    if (selectedAns === null || isAnswered) return;
    
    const isCorrect = selectedAns === currentQuestion.correctIndex;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    
    setHistory(prev => [...prev, {
      questionIdx: currentIdx,
      userSelection: selectedAns,
      isCorrect
    }]);

    setIsAnswered(true);
  };

  const handleNext = () => {
    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedAns(null);
      setIsAnswered(false);
    } else {
      setShowResult(true);
    }
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setSelectedAns(null);
    setIsAnswered(false);
    setScore(0);
    setShowResult(false);
    setHistory([]);
  };

  return (
    <div className="bg-cyber-card border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden" id="quiz-container">
      {/* Background Neon Glow Grid */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-green-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6" id="quiz-header">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyan-950/80 border border-cyan-800/50 rounded-xl text-cyber-blue">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-white tracking-tight">CyberGuard Academy</h3>
            <p className="text-xs text-slate-400 font-mono">Defensive Training Quiz</p>
          </div>
        </div>
        {!showResult && (
          <span className="text-xs font-mono px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-cyan-400">
            Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}
          </span>
        )}
      </div>

      {!showResult ? (
        <div className="space-y-6" id="quiz-question-box">
          {/* Progress bar */}
          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-1.5 transition-all duration-300" 
              style={{ width: `${((currentIdx) / QUIZ_QUESTIONS.length) * 100}%` }}
            />
          </div>

          <h4 className="font-display font-medium text-slate-100 text-base md:text-lg leading-relaxed flex gap-3">
            <HelpCircle className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <span>{currentQuestion.question}</span>
          </h4>

          <div className="space-y-3" id="quiz-options-list">
            {currentQuestion.options.map((option, idx) => {
              // Styling logic depending on answering states
              let borderClass = "border-slate-800 hover:border-slate-700 bg-slate-950/40";
              let textClass = "text-slate-300";
              let badgeElement = null;

              if (selectedAns === idx) {
                borderClass = "border-cyber-blue bg-cyan-950/20 text-cyan-300 ring-1 ring-cyan-500/30";
                textClass = "text-white font-medium";
              }

              if (isAnswered) {
                if (idx === currentQuestion.correctIndex) {
                  borderClass = "border-emerald-500 bg-emerald-950/20 text-emerald-300 ring-1 ring-emerald-500/30";
                  textClass = "text-emerald-200 font-medium";
                  badgeElement = <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
                } else if (selectedAns === idx) {
                  borderClass = "border-rose-500 bg-rose-950/20 text-rose-300 ring-1 ring-rose-500/30";
                  textClass = "text-rose-300";
                  badgeElement = <XCircle className="w-5 h-5 text-rose-400 shrink-0" />;
                } else {
                  borderClass = "border-slate-800/50 bg-slate-950/20 opacity-50";
                  textClass = "text-slate-500";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionClick(idx)}
                  disabled={isAnswered}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-start justify-between gap-3 ${borderClass} cursor-pointer disabled:cursor-not-allowed`}
                  id={`option-btn-${idx}`}
                >
                  <div className="flex gap-3">
                    <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs shrink-0 mt-0.5 ${
                      selectedAns === idx ? "border-cyber-blue text-cyber-blue bg-cyan-950/50" : "border-slate-700 text-slate-500"
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className={`text-sm leading-relaxed ${textClass}`}>{option}</span>
                  </div>
                  {badgeElement}
                </button>
              );
            })}
          </div>

          {/* Explanation panel */}
          {isAnswered && (
            <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl animate-fade-in" id="quiz-explanation">
              <h5 className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <span>🛡️ Security Analysis</span>
              </h5>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex justify-end pt-2" id="quiz-footer-actions">
            {!isAnswered ? (
              <button
                onClick={handleVerify}
                disabled={selectedAns === null}
                className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-sm rounded-xl transition-all shadow-lg shadow-cyan-500/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500"
                id="verify-btn"
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm rounded-xl transition-all border border-slate-700 flex items-center gap-2 cursor-pointer"
                id="next-btn"
              >
                <span>{currentIdx < QUIZ_QUESTIONS.length - 1 ? "Next Question" : "View Final Results"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-8 space-y-6 animate-fade-in" id="quiz-results-box">
          <div className="inline-flex items-center justify-center p-4 bg-cyan-950/40 border border-cyan-500/20 rounded-full text-cyber-blue mb-2">
            <Award className="w-16 h-16 animate-pulse" />
          </div>

          <div className="space-y-2">
            <h4 className="font-display text-2xl font-bold text-white tracking-tight">Training Session Complete!</h4>
            <p className="text-slate-400 text-sm max-w-md mx-auto">
              You have completed the CyberGuard defensive awareness drill. Here is your final security score:
            </p>
          </div>

          <div className="inline-block px-8 py-4 bg-slate-950/60 border border-slate-800 rounded-2xl" id="quiz-score-badge">
            <span className="block text-4xl font-extrabold text-white font-mono tracking-tight">
              {score} / {QUIZ_QUESTIONS.length}
            </span>
            <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest block mt-1">
              {score === QUIZ_QUESTIONS.length ? "🛡️ System Immune" : score >= 4 ? "🟢 Strong Defenses" : "⚠️ Systems Vulnerable"}
            </span>
          </div>

          <div className="max-w-md mx-auto text-left space-y-3 bg-slate-950/40 p-4 border border-slate-900 rounded-xl" id="quiz-summary-review">
            <h5 className="text-xs font-mono text-slate-400 uppercase tracking-widest pb-1 border-b border-slate-900">Drill Breakdown:</h5>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              {history.map((h, i) => (
                <div key={i} className="flex items-center gap-2 text-slate-300">
                  <span className="text-slate-500">Q{i+1}:</span>
                  <span className={h.isCorrect ? "text-emerald-400" : "text-rose-400"}>
                    {h.isCorrect ? "PASS" : "FAIL"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={handleReset}
              className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm rounded-xl transition-all border border-slate-700 inline-flex items-center gap-2 cursor-pointer"
              id="retry-btn"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Defensive Drill</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
