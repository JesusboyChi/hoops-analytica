'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Activity, Target, Zap, ChevronRight, RefreshCw, AlertTriangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

type AnalysisResult = {
  predictedWinner: string;
  confidenceScore: number;
  keyFactors: string[];
  markdownBreakdown: string;
};

export default function Home() {
  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = async () => {
    if (!teamA.trim() || !teamB.trim()) {
      setError('Please enter both teams.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamA, teamB }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze matchup.');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center py-12 px-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-orange-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="w-full max-w-3xl z-10 flex flex-col items-center">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm font-semibold mb-6">
            <Zap size={14} className="fill-orange-400" />
            AI-Powered Intelligence
          </div>
          <h1 className="text-5xl md:text-6xl font-black font-outfit tracking-tight mb-4">
            Hoops<span className="text-orange-500">Analytica</span>
          </h1>
          <p className="text-slate-400 max-w-lg mx-auto text-lg">
            Real-time deep web scouting factoring injuries, H2H history, and season momentum.
          </p>
        </motion.div>

        {/* Input Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-xl glass-panel rounded-2xl p-6 md:p-8 mb-8"
        >
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium text-slate-300">Home/Team A</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text" 
                  value={teamA}
                  onChange={(e) => setTeamA(e.target.value)}
                  placeholder="e.g. Lakers"
                  className="w-full bg-slate-950/50 border border-slate-800 focus:border-orange-500/50 rounded-xl py-3 pl-10 pr-4 text-slate-100 placeholder:text-slate-600 outline-none transition-all"
                  disabled={loading}
                />
              </div>
            </div>
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium text-slate-300">Away/Team B</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text" 
                  value={teamB}
                  onChange={(e) => setTeamB(e.target.value)}
                  placeholder="e.g. Warriors"
                  className="w-full bg-slate-950/50 border border-slate-800 focus:border-orange-500/50 rounded-xl py-3 pl-10 pr-4 text-slate-100 placeholder:text-slate-600 outline-none transition-all"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          <button 
            onClick={handleAnalyze}
            disabled={loading || !teamA || !teamB}
            className="w-full bg-gradient-to-b from-orange-500 to-orange-700 hover:from-orange-400 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl shadow-lg shadow-orange-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <RefreshCw className="animate-spin" size={20} />
                Scanning Live Data...
              </>
            ) : (
              <>
                Analyze Matchup
                <ChevronRight size={20} />
              </>
            )}
          </button>

          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3 text-red-400 text-sm">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}
        </motion.div>

        {/* Results Section */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="w-full"
            >
              <div className="glass-panel rounded-2xl overflow-hidden mb-8 border-t border-orange-500/30">
                
                {/* Top Metrics Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-800 bg-slate-900/40">
                  
                  <div className="p-6 flex flex-col items-center justify-center text-center">
                    <span className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Predicted Winner</span>
                    <h2 className="text-3xl font-black font-outfit text-white">{result.predictedWinner}</h2>
                  </div>

                  <div className="p-6 flex flex-col items-center justify-center">
                    <span className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-3">AI Confidence</span>
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="40" className="stroke-slate-800" strokeWidth="8" fill="none" />
                        <motion.circle 
                          cx="50" cy="50" r="40" 
                          className="stroke-orange-500" 
                          strokeWidth="8" 
                          strokeDasharray={`${2 * Math.PI * 40}`}
                          initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                          animate={{ strokeDashoffset: (2 * Math.PI * 40) - ((2 * Math.PI * 40) * (result.confidenceScore / 100)) }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          fill="none" 
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center font-bold text-2xl">
                        {result.confidenceScore}%
                      </div>
                    </div>
                  </div>

                  <div className="p-6 flex flex-col justify-center">
                    <span className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Target size={14} /> Key Factors
                    </span>
                    <ul className="space-y-2">
                      {result.keyFactors.map((factor, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                          <Activity size={14} className="text-orange-500 mt-0.5 shrink-0" />
                          <span>{factor}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>

                {/* Markdown Breakdown */}
                <div className="p-8 bg-slate-950/40">
                   <h3 className="text-white font-outfit font-bold text-xl mb-6 pb-2 border-b border-slate-800">Scout's Detailed Breakdown</h3>
                   <div className="prose-custom max-w-none">
                      <ReactMarkdown>{result.markdownBreakdown}</ReactMarkdown>
                   </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="text-center text-slate-600 text-sm pb-8">
           Powered by Gemini and Google Search Grounding.
        </div>
      </div>
    </main>
  );
}
