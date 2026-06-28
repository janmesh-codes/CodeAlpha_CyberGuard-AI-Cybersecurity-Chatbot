import { useState, useEffect } from "react";
import { KeyRound, Shield, AlertTriangle, CheckCircle, RefreshCw, Eye, EyeOff, Copy } from "lucide-react";

interface StrengthCriteria {
  label: string;
  met: boolean;
}

export default function PasswordChecker() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState({ score: 0, label: "Empty", color: "bg-slate-800" });
  const [copied, setCopied] = useState(false);

  const criteria: StrengthCriteria[] = [
    { label: "At least 12 characters long", met: password.length >= 12 },
    { label: "Contains an uppercase letter", met: /[A-Z]/.test(password) },
    { label: "Contains a lowercase letter", met: /[a-z]/.test(password) },
    { label: "Contains a number", met: /[0-9]/.test(password) },
    { label: "Contains a special character (!@#$%^&*)", met: /[^A-Za-z0-9]/.test(password) }
  ];

  useEffect(() => {
    if (!password) {
      setStrength({ score: 0, label: "Empty", color: "bg-slate-800" });
      return;
    }

    let score = 0;
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    let label = "Extremely Weak 🔴";
    let color = "bg-rose-600";

    if (score === 2) {
      label = "Weak 🟠";
      color = "bg-orange-500";
    } else if (score === 3) {
      label = "Moderate 🟡";
      color = "bg-yellow-500";
    } else if (score === 4) {
      label = "Strong 🟢";
      color = "bg-emerald-500";
    } else if (score === 5) {
      label = "Military Grade 🛡️";
      color = "bg-cyan-400";
    }

    setStrength({ score, label, color });
  }, [password]);

  const generateSecurePassword = () => {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";
    const allChars = uppercase + lowercase + numbers + symbols;

    // Chaining strategy: make sure we have at least one of each
    let generated = "";
    generated += uppercase[Math.floor(Math.random() * uppercase.length)];
    generated += lowercase[Math.floor(Math.random() * lowercase.length)];
    generated += numbers[Math.floor(Math.random() * numbers.length)];
    generated += symbols[Math.floor(Math.random() * symbols.length)];

    const remainderLength = 12 + Math.floor(Math.random() * 5); // 16-20 total length
    for (let i = 0; i < remainderLength; i++) {
      generated += allChars[Math.floor(Math.random() * allChars.length)];
    }

    // Shuffle the generated password
    const shuffled = generated.split("").sort(() => 0.5 - Math.random()).join("");
    setPassword(shuffled);
  };

  const copyToClipboard = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-cyber-card border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden" id="password-checker-container">
      {/* Background radial highlight */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center gap-3 border-b border-slate-800/80 pb-4 mb-6" id="password-header">
        <div className="p-2 bg-cyan-950/80 border border-cyan-800/50 rounded-xl text-cyber-blue">
          <KeyRound className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-white tracking-tight">Vulnerability Scanner</h3>
          <p className="text-xs text-slate-400 font-mono">Password Strength Auditing</p>
        </div>
      </div>

      <div className="space-y-6" id="password-body">
        {/* Input area */}
        <div className="space-y-2">
          <label className="block text-xs font-mono uppercase tracking-widest text-slate-400">Enter Password to Analyze</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Type or generate a secure password..."
              className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyan-500 text-sm rounded-xl px-4 py-3.5 pr-24 text-white font-mono focus:outline-none transition-all focus:ring-1 focus:ring-cyan-500/20"
              id="password-input-field"
            />
            <div className="absolute right-2 top-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1.5 hover:bg-slate-900 text-slate-400 hover:text-white rounded-lg transition-all"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={copyToClipboard}
                disabled={!password}
                className="p-1.5 hover:bg-slate-900 text-slate-400 hover:text-white rounded-lg transition-all disabled:opacity-30"
                title="Copy password"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
          {copied && (
            <p className="text-right text-[10px] font-mono text-cyan-400 animate-fade-in">✓ Copied securely to clipboard!</p>
          )}
        </div>

        {/* Strength Progress Indicator */}
        {password && (
          <div className="space-y-2" id="strength-display">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-400">Strength Level:</span>
              <span className="text-white font-bold">{strength.label}</span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full ${strength.color} transition-all duration-300`}
                style={{ width: `${(strength.score / 5) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Audit criteria checklist */}
        <div className="bg-slate-950/40 border border-slate-900/60 rounded-xl p-4 space-y-2.5" id="criteria-checklist">
          <h4 className="text-xs font-mono text-slate-400 uppercase tracking-widest pb-1 border-b border-slate-900/80">Security Audit Criteria</h4>
          <div className="space-y-2">
            {criteria.map((crit, idx) => (
              <div key={idx} className="flex items-center gap-2.5 text-xs">
                {crit.met ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-slate-600 shrink-0" />
                )}
                <span className={crit.met ? "text-slate-200" : "text-slate-500 font-normal"}>{crit.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Panel */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2" id="password-actions">
          <button
            onClick={generateSecurePassword}
            className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/20 hover:border-cyan-500/40 font-mono text-xs uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Generate Secure Key</span>
          </button>
        </div>

        {/* Cybersecurity awareness tip */}
        <div className="p-4 bg-cyan-950/20 border border-cyan-800/10 rounded-xl text-xs text-slate-300 leading-relaxed" id="password-advisory">
          <span className="font-mono text-cyan-400 uppercase tracking-widest block mb-1">💡 Pro Advisory: Passphrases</span>
          Rather than memorizing complex characters like <code className="text-emerald-400">P@$$w0rd!</code>, use a combination of 4 random words (e.g. <code className="text-emerald-400">correct-horse-battery-staple</code>). They are easy to remember, yet computationally take millions of years to crack with brute-force dictionary software!
        </div>
      </div>
    </div>
  );
}
