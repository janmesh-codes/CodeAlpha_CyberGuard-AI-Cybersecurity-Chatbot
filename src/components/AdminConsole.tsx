import { useState, useEffect } from "react";
import { Database, Trash2, RefreshCw, ThumbsUp, ThumbsDown, MessageSquare, AlertTriangle } from "lucide-react";
import { DatabaseLog } from "../types";

export default function AdminConsole() {
  const [logs, setLogs] = useState<DatabaseLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/logs");
      if (!res.ok) throw new Error("Failed to load logs");
      const data = await res.json();
      if (data.status === "success") {
        setLogs(data.data);
      }
    } catch (err: any) {
      console.error(err);
      setError("Unable to connect to backend server. Ensure the app dev server is running.");
    } finally {
      setLoading(false);
    }
  };

  const clearLogs = async () => {
    if (!window.confirm("Are you sure you want to clear all persistent logs from the server database? This action is irreversible.")) return;
    try {
      const res = await fetch("/api/logs/clear", { method: "POST" });
      if (res.ok) {
        setLogs([]);
        alert("Server chat logs database has been wiped successfully.");
      }
    } catch (err) {
      console.error(err);
      alert("Error clearing database.");
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="bg-cyber-card border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden" id="admin-console-container">
      {/* Background neon elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800/80 pb-4 mb-6 gap-3" id="admin-header">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-950/80 border border-purple-800/50 rounded-xl text-cyber-purple">
            <Database className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-white tracking-tight">Logs Dashboard</h3>
            <p className="text-xs text-slate-400 font-mono">Durable Cloud Log Database</p>
          </div>
        </div>

        <div className="flex items-center gap-2" id="admin-actions">
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="p-2 hover:bg-slate-900 text-slate-400 hover:text-white rounded-lg transition-all border border-slate-800 flex items-center gap-1.5 text-xs font-mono disabled:opacity-50 cursor-pointer"
            title="Refresh database logs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
          <button
            onClick={clearLogs}
            disabled={logs.length === 0}
            className="p-2 hover:bg-rose-950/40 text-rose-400 hover:text-rose-300 rounded-lg transition-all border border-rose-950/20 flex items-center gap-1.5 text-xs font-mono disabled:opacity-30 cursor-pointer"
            title="Clear database logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Wipe Logs</span>
          </button>
        </div>
      </div>

      <div className="space-y-4" id="admin-body">
        {/* Metric Overview cards */}
        <div className="grid grid-cols-3 gap-3" id="metrics-grid">
          <div className="bg-slate-950/60 p-4 border border-slate-900 rounded-xl text-center">
            <span className="block text-xs font-mono text-slate-500 uppercase tracking-wider">Total Records</span>
            <span className="text-xl md:text-2xl font-bold font-mono text-white mt-1 block">{logs.length}</span>
          </div>
          <div className="bg-slate-950/60 p-4 border border-slate-900 rounded-xl text-center">
            <span className="block text-xs font-mono text-slate-500 uppercase tracking-wider">Helpful 👍</span>
            <span className="text-xl md:text-2xl font-bold font-mono text-emerald-400 mt-1 block">
              {logs.filter(log => log.feedback === "helpful").length}
            </span>
          </div>
          <div className="bg-slate-950/60 p-4 border border-slate-900 rounded-xl text-center">
            <span className="block text-xs font-mono text-slate-500 uppercase tracking-wider">Not Helpful 👎</span>
            <span className="text-xl md:text-2xl font-bold font-mono text-rose-400 mt-1 block">
              {logs.filter(log => log.feedback === "not_helpful").length}
            </span>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-950/20 border border-rose-500/20 text-rose-300 rounded-xl text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Database log timeline */}
        <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-4 min-h-[200px]" id="database-log-timeline">
          <h4 className="text-xs font-mono text-slate-400 uppercase tracking-widest pb-1 border-b border-slate-900 mb-4">
            Live Chat Logs Timeline (chat_logs)
          </h4>

          {loading ? (
            <div className="text-center py-12 text-slate-500 font-mono text-xs">
              Fetching transactional database logs...
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs leading-relaxed space-y-1">
              <p>📭 Database table is currently empty.</p>
              <p className="font-mono text-[10px]">Chat logs will be appended here in real-time as users engage with CyberGuard AI.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[360px] overflow-y-auto pr-2" id="log-records-list">
              {logs.map((log) => (
                <div key={log.id} className="p-3.5 bg-slate-950/80 border border-slate-850 rounded-lg text-xs space-y-2.5 hover:border-slate-800 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-900 pb-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
                      <span className="text-cyan-400 bg-cyan-950/40 px-1 py-0.5 rounded border border-cyan-900/30 font-bold uppercase">ID: {log.id.slice(-8)}</span>
                      <span>Session: {log.sessionId.slice(-6)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono">
                      <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      {log.feedback && (
                        <span className={`px-1.5 py-0.5 rounded border flex items-center gap-1 ${
                          log.feedback === "helpful"
                            ? "bg-emerald-950/20 text-emerald-400 border-emerald-900/40"
                            : "bg-rose-950/20 text-rose-400 border-rose-900/40"
                        }`}>
                          {log.feedback === "helpful" ? <ThumbsUp className="w-3 h-3" /> : <ThumbsDown className="w-3 h-3" />}
                          <span className="uppercase text-[9px] font-bold">{log.feedback.replace("_", " ")}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-start gap-1.5">
                      <span className="font-mono text-slate-500 shrink-0">User:</span>
                      <p className="text-slate-300 italic font-sans">"{log.userMessage}"</p>
                    </div>
                    <div className="flex items-start gap-1.5 pt-1">
                      <span className="font-mono text-slate-500 shrink-0">Bot:</span>
                      <div className="text-slate-400 space-y-1 font-sans">
                        <p className="font-medium text-slate-300">{log.botResponse.explanation}</p>
                        <div className="flex items-center gap-1 text-[10px] font-mono mt-1 text-slate-500">
                          <span>Source:</span>
                          <span className="text-cyan-400 uppercase font-bold">{log.botResponse.source}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
