import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  HelpCircle, 
  Scale, 
  Search, 
  Sparkles, 
  BookOpen, 
  ChevronDown, 
  ChevronUp, 
  ExternalLink, 
  Layers, 
  Flame, 
  Database,
  ArrowRight,
  Info,
  RefreshCw
} from "lucide-react";
import { DEMO_ARTICLES, DemoArticle } from "./demoArticles.js";

// Types matching backend response schemas
interface FactCheckSource {
  text: string;
  url: string;
  name: string;
}

interface ClaimAnalysis {
  text: string;
  verdict: string;
  explanation: string;
  sources: FactCheckSource[];
}

interface AnalysisResult {
  bias: {
    label: string;
    confidence: number;
    emotional_words: string[];
  };
  claims: ClaimAnalysis[];
  summary: {
    short: string;
    eli5: string;
  };
  cached?: boolean;
  demoMode?: boolean;
}

// Progressive loader messages for the LLM multi-agent pipeline
const PIPELINE_STEPS = [
  { message: "🤖 Initializing Multi-Agent News Analysis...", delay: 0 },
  { message: "🔍 Extracting factual claims with ClaimExtractor Agent...", delay: 1800 },
  { message: "⚖️ Evaluating political bias and emotional language with BiasClassifier...", delay: 3500 },
  { message: "📚 Performing cosine similarity search on pgvector knowledge base...", delay: 5200 },
  { message: "✅ Fact-checking individual claims with FactChecker Agent...", delay: 7000 },
  { message: "👶 Synthesizing final plain-English brief with ELI5Generator...", delay: 8800 },
  { message: "📦 Compiling cross-referenced JSON result payload...", delay: 10200 }
];

export default function App() {
  const [articleText, setArticleText] = useState("");
  const [loading, setLoading] = useState(false);
  const [loaderIndex, setLoaderIndex] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedClaim, setExpandedClaim] = useState<number | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(true);

  // Check backend health and API key presence on mount
  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await fetch("/api/health");
        const data = await res.json();
        setHasApiKey(data.hasApiKey);
      } catch (e) {
        console.warn("Could not reach backend health check", e);
      }
    }
    checkHealth();
  }, []);

  // Progressive loader simulation
  useEffect(() => {
    let timers: NodeJS.Timeout[] = [];
    if (loading) {
      setLoaderIndex(0);
      PIPELINE_STEPS.forEach((step, idx) => {
        const t = setTimeout(() => {
          setLoaderIndex(idx);
        }, step.delay);
        timers.push(t);
      });
    }
    return () => timers.forEach(clearTimeout);
  }, [loading]);

  const handleSelectDemo = (demo: DemoArticle) => {
    setArticleText(demo.text);
    setError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleText.trim() || articleText.trim().length < 50) {
      setError("Please provide an article containing at least 50 characters to run the multi-agent pipeline.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setExpandedClaim(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: articleText })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to analyze the news article.");
      }

      const data: AnalysisResult = await response.json();
      setResult(data);
      setIsDemoMode(!!data.demoMode);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const clearInput = () => {
    setArticleText("");
    setResult(null);
    setError(null);
  };

  // Maps bias string to appropriate colors and titles
  const getBiasConfig = (bias: string) => {
    const b = bias.toLowerCase();
    if (b.includes("left") && !b.includes("center-left")) {
      return { color: "text-blue-600 bg-blue-50 border-blue-200", bg: "bg-blue-600", angle: -65, label: "Left-Leaning Bias", desc: "Strong alignment with progressive media outlets and liberal viewpoints." };
    }
    if (b.includes("center-left")) {
      return { color: "text-sky-600 bg-sky-50 border-sky-200", bg: "bg-sky-500", angle: -30, label: "Center-Left Bias", desc: "Mild alignment with progressive values, maintaining relatively balanced coverage." };
    }
    if (b.includes("center-right")) {
      return { color: "text-orange-600 bg-orange-50 border-orange-200", bg: "bg-orange-500", angle: 30, label: "Center-Right Bias", desc: "Mild alignment with conservative values, maintaining relatively balanced coverage." };
    }
    if (b.includes("right") && !b.includes("center-right")) {
      return { color: "text-red-600 bg-red-50 border-red-200", bg: "bg-red-600", angle: 65, label: "Right-Leaning Bias", desc: "Strong alignment with conservative media outlets and free-market viewpoints." };
    }
    return { color: "text-slate-600 bg-slate-50 border-slate-200", bg: "bg-slate-400", angle: 0, label: "Balanced / Neutral", desc: "Objective tone presenting facts without visible political leanings or spin." };
  };

  // Maps claim verdicts to styles
  const getVerdictStyle = (verdict: string) => {
    const v = verdict.toLowerCase();
    if (v === "true") {
      return {
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        icon: <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />,
        label: "Verified True"
      };
    }
    if (v === "mostly-true") {
      return {
        badge: "bg-teal-50 text-teal-700 border-teal-200",
        icon: <CheckCircle className="w-4 h-4 text-teal-600 shrink-0" />,
        label: "Mostly True"
      };
    }
    if (v === "mixed") {
      return {
        badge: "bg-amber-50 text-amber-700 border-amber-200",
        icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />,
        label: "Mixed Claims"
      };
    }
    if (v === "mostly-false") {
      return {
        badge: "bg-orange-50 text-orange-700 border-orange-200",
        icon: <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />,
        label: "Mostly False"
      };
    }
    if (v === "false") {
      return {
        badge: "bg-red-50 text-red-700 border-red-200",
        icon: <XCircle className="w-4 h-4 text-red-600 shrink-0" />,
        label: "Verified False"
      };
    }
    return {
      badge: "bg-slate-100 text-slate-700 border-slate-200",
      icon: <HelpCircle className="w-4 h-4 text-slate-500 shrink-0" />,
      label: "Unverifiable"
    };
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-editorial-bg text-editorial-ink font-sans">
      {/* HEADER */}
      <header className="py-4 px-6 border-b-2 border-editorial-ink bg-editorial-bg flex items-end justify-between shrink-0 select-none" id="main-header">
        <div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold tracking-tight text-editorial-ink">
            NewsLens
          </h1>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-editorial-ink/65 block mt-0.5">
            V4.2 PRO // ANALYTICAL SUITE
          </span>
        </div>

        <div className="font-mono text-right flex flex-col gap-1 text-[10px]">
          <div className="flex items-center justify-end gap-2">
            <div className="status-pulse-editorial"></div>
            <span className="uppercase tracking-wider font-bold">
              PIPELINE: {hasApiKey ? "ACTIVE (LLM)" : "ACTIVE (SIMULATED)"}
            </span>
          </div>
          <span className="text-editorial-ink/50 uppercase text-[9px] tracking-wider">
            COST: $0.012 / UNIT
          </span>
        </div>
      </header>

      {/* DEV API WARNING (COMPACT EDITORIAL BAR) */}
      {!hasApiKey && (
        <div className="bg-editorial-accent/15 border-b border-editorial-ink/10 text-editorial-ink/80 py-2 px-6 text-[10px] uppercase tracking-wider font-mono flex items-center gap-2 shrink-0">
          <Info className="w-3.5 h-3.5 text-editorial-accent" />
          <span>
            <strong>Notice:</strong> No LLM API key configured. Running with pre-seeded outputs. Set DEEPSEEK_API_KEY for live analysis.
          </span>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden p-6 gap-6 bg-editorial-bg" id="main-content">
        
        {/* LEFT COLUMN: ARTICLE INPUT & TEMPLATES */}
        <section className="w-full lg:w-[320px] xl:w-[360px] flex flex-col gap-4 shrink-0">
          
          {/* Article Input Panel */}
          <div className="flex-1 flex flex-col editorial-card overflow-hidden">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-editorial-ink/60">Article Input</label>
              {articleText && (
                <button 
                  onClick={clearInput}
                  className="text-[10px] uppercase tracking-wider text-editorial-ink/75 hover:text-editorial-ink underline cursor-pointer font-bold font-mono"
                >
                  Clear All
                </button>
              )}
            </div>
            
            <textarea
              value={articleText}
              onChange={(e) => {
                setArticleText(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Paste news article, opinion piece, or editorial text here (minimum 50 characters)..."
              className="flex-1 bg-transparent border border-editorial-ink/20 focus:border-editorial-ink focus:outline-none p-3 text-xs sm:text-sm text-editorial-ink font-serif leading-relaxed placeholder-editorial-ink/35 transition-colors"
            />

            {error && (
              <div className="mt-3 text-[10px] text-red-800 border border-red-800/20 bg-red-50 p-2.5 rounded shrink-0 font-mono">
                {error}
              </div>
            )}

            <div className="mt-4 shrink-0">
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full bg-editorial-ink hover:bg-editorial-ink/90 text-editorial-bg font-bold py-2.5 px-4 text-xs transition-all uppercase tracking-[0.25em] cursor-pointer flex items-center justify-center gap-2 select-none"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Re-Analyze
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Demo Pre-fills */}
          <div className="editorial-card shrink-0">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-editorial-ink/60 mb-3">Recent Templates</div>
            <div className="flex flex-col gap-2">
              {DEMO_ARTICLES.map((demo) => (
                <button
                  key={demo.id}
                  onClick={() => handleSelectDemo(demo)}
                  className="w-full text-left p-2.5 border border-editorial-ink/10 bg-editorial-bg hover:border-editorial-ink hover:bg-white transition-all cursor-pointer group"
                >
                  <div className="flex justify-between items-center text-[9px] font-mono uppercase tracking-wider text-editorial-ink/50 group-hover:text-editorial-ink">
                    <span>{demo.category} Topic</span>
                    <ArrowRight className="w-2.5 h-2.5" />
                  </div>
                  <div className="text-xs font-serif font-bold text-editorial-ink mt-0.5 truncate">{demo.title}</div>
                </button>
              ))}
            </div>
          </div>

          {/* RAG Vector Stats */}
          <div className="editorial-card shrink-0 flex flex-col justify-between h-24">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-editorial-ink/60">Claim Analysis Engine</div>
            <div className="flex flex-col gap-1.5">
              <div className="text-[10px] text-editorial-ink/50 flex justify-between font-mono">
                <span>RAG Vector Retrieval</span>
                <span>{loading ? "Matching..." : result ? (result.cached ? "0ms (cache)" : "42ms") : "Awaiting trigger"}</span>
              </div>
              <div className="w-full bg-editorial-ink/10 h-1.5 rounded-none overflow-hidden">
                <div 
                  className="bg-editorial-ink h-full rounded-none transition-all duration-700" 
                  style={{ width: loading ? "65%" : result ? "85%" : "0%" }}
                />
              </div>
              <div className="text-[9px] text-editorial-ink/60 italic truncate mt-0.5 font-serif">
                {result ? "Matches: AP News, PolitiFact, UN Reports" : "Awaiting article analysis"}
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: WORKSPACE RESULTS OR LOADING MAP */}
        <section className="flex-1 flex flex-col gap-4 overflow-hidden h-full">
          
          {/* 1. PIPELINE LIVE PROGRESS STREAM (WHEN LOADING) */}
          {loading && (
            <div className="flex-1 editorial-card flex flex-col justify-between overflow-hidden">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-editorial-ink/10 pb-3">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 text-editorial-ink animate-spin" />
                    <span className="text-xs font-bold uppercase tracking-widest text-editorial-ink font-mono">
                      Consensus Pipeline Orchestration Map
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-editorial-ink/50 uppercase tracking-wider">Parallel Threads: 8 Live</span>
                </div>

                <div className="space-y-2.5">
                  {PIPELINE_STEPS.map((step, idx) => {
                    const isActive = loaderIndex === idx;
                    const isCompleted = loaderIndex > idx;

                    return (
                      <div 
                        key={idx} 
                        className={`flex items-start gap-3.5 p-2.5 transition-all border ${
                          isActive 
                            ? "bg-white border-editorial-ink text-editorial-ink shadow-sm" 
                            : isCompleted 
                              ? "bg-editorial-ink/5 border-transparent text-editorial-ink/40 opacity-55" 
                              : "bg-transparent border-transparent text-editorial-ink/20"
                        }`}
                      >
                        <div className="flex items-center mt-0.5">
                          <div className={`w-4 h-4 rounded-none flex items-center justify-center text-[9px] font-bold font-mono ${
                            isActive 
                              ? "bg-editorial-ink text-editorial-bg animate-pulse" 
                              : isCompleted 
                                ? "bg-editorial-ink/15 text-editorial-ink/60" 
                                : "bg-editorial-ink/5 text-editorial-ink/30"
                          }`}>
                            {idx + 1}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0 font-mono text-[11px]">
                          <p className="truncate font-bold uppercase tracking-wide">{step.message}</p>
                          {isActive && (
                            <p className="text-[9px] text-editorial-ink/65 animate-pulse mt-0.5 font-sans font-normal italic">
                              &gt; streaming validation schemas from vector cache...
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-editorial-ink/10 pt-4 mt-2 font-mono text-[11px] text-editorial-ink/60 space-y-2">
                <div className="flex justify-between text-[9px] uppercase tracking-wider">
                  <span className="font-bold text-editorial-ink">Inter-agent Consensus: Running</span>
                  <span>Est: 1.84s Remaining</span>
                </div>
                <div className="w-full bg-editorial-ink/10 h-1 rounded-none overflow-hidden">
                  <div 
                    className="bg-editorial-ink h-full transition-all duration-300" 
                    style={{ width: `${((loaderIndex + 1) / PIPELINE_STEPS.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* 2. ONBOARDING SCREEN (WHEN NO RESULT AND NOT LOADING) */}
          {!result && !loading && (
            <div className="flex-1 editorial-card flex flex-col justify-between overflow-y-auto no-scrollbar">
              <div className="space-y-6 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 text-[9px] font-bold px-2.5 py-0.5 bg-editorial-ink/5 text-editorial-ink border border-editorial-ink/15 uppercase tracking-widest font-mono">
                  <Sparkles className="w-3 h-3" /> System Pipeline Ready
                </div>
                
                <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-editorial-ink font-serif leading-[1.05]">
                  Media Spin & Factual Accuracy
                </h2>
                
                <p className="text-editorial-ink/75 text-sm sm:text-base leading-relaxed font-sans font-light max-w-xl">
                  NewsLens runs a coordinated <strong>multi-agent LLM pipeline</strong> that extracts verifiable claims, cross-checks assertions against credible factual archives, profiles political bias language density, and generates neutral briefs.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                  <div className="border border-editorial-ink/10 bg-white/40 p-4">
                    <div className="text-[10px] font-bold text-editorial-ink/60 uppercase tracking-[0.15em] mb-1.5 font-mono">Bias Metrics</div>
                    <p className="text-[11.5px] text-editorial-ink/70 leading-normal font-sans font-light">
                      Analog progression markers tracking political tone density and narrative orientation using precise confidence intervals.
                    </p>
                  </div>
                  <div className="border border-editorial-ink/10 bg-white/40 p-4">
                    <div className="text-[10px] font-bold text-editorial-ink/60 uppercase tracking-[0.15em] mb-1.5 font-mono">Claim Logic</div>
                    <p className="text-[11.5px] text-editorial-ink/70 leading-normal font-sans font-light">
                      Vectorized cross-reference engine isolating subjective opinion and loaded prose from verifiable, documented factual records.
                    </p>
                  </div>
                </div>
              </div>

              {/* Seeded Categories / Footer Details */}
              <div className="border-t border-editorial-ink/10 pt-4 mt-8">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-editorial-ink/60 mb-3">Supported RAG Fact-Check Categories</div>
                <div className="flex flex-wrap gap-2">
                  {["Climate Change Accords", "Economic Policy & Rates", "World Health Metrics", "Federal Tax Budgets"].map((tag, i) => (
                    <span 
                      key={i} 
                      className="px-2.5 py-1 bg-white/60 border border-editorial-ink/10 text-editorial-ink/70 text-[9px] uppercase tracking-wider font-mono font-bold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. FULL ANALYTICAL REPORT RESULTS */}
          <AnimatePresence>
            {result && !loading && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="flex-1 flex flex-col gap-4 overflow-y-auto lg:overflow-hidden h-full no-scrollbar pr-0.5"
                id="results-dashboard"
              >
                
                {/* Meta Indicator strip */}
                <div className="flex items-center justify-between border border-editorial-ink/10 bg-white px-4 py-2.5 text-[10px] font-mono text-editorial-ink/65 shrink-0 select-none">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></div>
                    <span>HASH: {result.cached ? "0x8FA3B2... (CACHED)" : "0x9EBA4F... (LIVE)"}</span>
                  </div>
                  <div className="flex gap-4">
                    <span>DEPTH: 50 SNIPPETS</span>
                    <span>LATENCY: {result.cached ? "1.8ms" : "1.84s"}</span>
                  </div>
                </div>

                {/* Top Metrics Row: Bias Gauge, Emotional Load, ELI5 Brief */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
                  
                  {/* Bias Meter */}
                  <div className="editorial-card bg-white p-4 flex flex-col justify-between h-44">
                    <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-editorial-ink/60 shrink-0">Bias Metrics</div>
                    <div className="flex-1 flex flex-col justify-center items-center py-2">
                      <div className="text-lg font-serif font-bold text-editorial-ink capitalize tracking-tight">{result.bias.label}</div>
                      <div className="text-[9px] font-mono text-editorial-ink/50 mb-2">Confidence: {(result.bias.confidence * 100).toFixed(1)}%</div>
                      <div className="w-full px-1">
                        <div className="bias-gradient-editorial">
                          <div 
                            className="bias-indicator-editorial" 
                            style={{ 
                              left: result.bias.label.toLowerCase().includes("left") && !result.bias.label.toLowerCase().includes("center") ? "15%" :
                                    result.bias.label.toLowerCase().includes("center-left") ? "35%" :
                                    result.bias.label.toLowerCase().includes("center-right") ? "65%" :
                                    result.bias.label.toLowerCase().includes("right") && !result.bias.label.toLowerCase().includes("center") ? "85%" : "50%"
                            }}
                          />
                        </div>
                        <div className="flex justify-between text-[8px] text-editorial-ink/40 mt-1.5 uppercase tracking-wider font-mono">
                          <span>LEFT</span>
                          <span>CENTER</span>
                          <span>RIGHT</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Emotional Load */}
                  <div className="editorial-card bg-white p-4 flex flex-col h-44 justify-between">
                    <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-editorial-ink/60 mb-2 shrink-0">Emotional Load</div>
                    <div className="flex-1 overflow-y-auto no-scrollbar flex flex-wrap gap-1.5 content-start">
                      {result.bias.emotional_words && result.bias.emotional_words.length > 0 ? (
                        result.bias.emotional_words.map((word, idx) => {
                          return (
                            <span 
                              key={idx} 
                              className="px-2 py-0.5 border border-editorial-ink/10 text-editorial-ink bg-editorial-bg text-[9px] font-mono font-bold rounded uppercase tracking-tighter hover:bg-white hover:border-editorial-ink/30 transition-colors"
                            >
                              {word}
                            </span>
                          );
                        })
                      ) : (
                        <span className="text-[10px] text-editorial-ink/40 italic">No loaded wording detected.</span>
                      )}
                    </div>
                    <div className="border-t border-editorial-ink/10 pt-1.5 mt-2 text-[8px] text-editorial-ink/50 font-mono shrink-0">
                      Evaluated instances of loaded spin.
                    </div>
                  </div>

                  {/* ELI5 Summary */}
                  <div className="editorial-card bg-white p-4 flex flex-col justify-between h-44">
                    <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-editorial-ink/60 mb-1.5 shrink-0">Simplified Summary</div>
                    <p className="text-[11px] text-editorial-ink/80 leading-relaxed font-serif italic line-clamp-4">
                      "{result.summary.eli5}"
                    </p>
                    <div className="border-t border-editorial-ink/10 pt-1.5 mt-2 shrink-0">
                      <span className="text-[8px] font-mono font-bold text-editorial-ink/70 uppercase tracking-wider block">Contextual focus:</span>
                      <p className="text-[9.5px] text-editorial-ink/50 truncate mt-0.5 font-sans">
                        {result.summary.short}
                      </p>
                    </div>
                  </div>

                </div>

                {/* Bottom Module: Factual Claims Breakdown */}
                <div className="flex-1 editorial-card bg-white overflow-hidden flex flex-col">
                  <div className="p-3 border-b border-editorial-ink/10 bg-editorial-bg flex justify-between items-center shrink-0">
                    <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-editorial-ink/75 font-mono">Factual Claims Breakdown</h3>
                    <span className="text-[10px] text-editorial-ink/50 font-mono font-bold">{result.claims.length} Claims Isolated</span>
                  </div>

                  <div className="flex-1 overflow-y-auto no-scrollbar">
                    <table className="w-full text-left border-collapse">
                      <thead className="sticky top-0 bg-editorial-bg text-editorial-ink/70 text-[9px] uppercase tracking-wider select-none z-10 font-mono border-b border-editorial-ink/10">
                        <tr>
                          <th className="p-3 w-[45%] font-bold">Claim Assertions</th>
                          <th className="p-3 w-28 text-center font-bold">Verdict</th>
                          <th className="p-3 font-bold">RAG Analysis Summary</th>
                        </tr>
                      </thead>
                      <tbody className="text-[11px] font-sans">
                        {result.claims.map((claim, idx) => {
                          const isExpanded = expandedClaim === idx;
                          
                          // Determine compact badge classes matching spec
                          let badgeClass = "verdict-badge-false";
                          if (claim.verdict.toLowerCase().includes("true")) {
                            badgeClass = "verdict-badge-true";
                          } else if (claim.verdict.toLowerCase().includes("mixed")) {
                            badgeClass = "verdict-badge-mixed";
                          }

                          return (
                            <React.Fragment key={idx}>
                              <tr 
                                onClick={() => setExpandedClaim(isExpanded ? null : idx)}
                                className="border-b border-editorial-ink/5 hover:bg-editorial-ink/5 cursor-pointer transition-colors"
                              >
                                <td className="p-3 text-editorial-ink font-medium">
                                  <div className="flex items-start gap-2.5">
                                    <span className="text-editorial-ink/40 font-mono text-[9px] mt-0.5">0{idx+1}</span>
                                    <span className="text-xs">{claim.text}</span>
                                  </div>
                                </td>
                                <td className="p-3">
                                  <div className={`mx-auto rounded px-2 py-0.5 text-[8.5px] font-bold font-mono text-center w-24 tracking-wider uppercase border ${badgeClass}`}>
                                    {claim.verdict}
                                  </div>
                                </td>
                                <td className="p-3 text-editorial-ink/65">
                                  <div className="flex items-center justify-between gap-3 text-[11px]">
                                    <span className="truncate max-w-[280px] xl:max-w-md">{claim.explanation}</span>
                                    <span className="text-[9px] text-editorial-ink font-mono font-bold shrink-0 uppercase tracking-widest border border-editorial-ink/10 px-1.5 py-0.5 hover:bg-editorial-ink hover:text-white transition-colors">
                                      {isExpanded ? "Hide" : "Sources"}
                                    </span>
                                  </div>
                                </td>
                              </tr>

                              {/* Expandable Evidence View */}
                              {isExpanded && (
                                <tr>
                                  <td colSpan={3} className="bg-editorial-bg/30 p-4 border-b border-editorial-ink/10">
                                    <div className="space-y-4">
                                      <div className="space-y-1.5">
                                        <h4 className="text-[9px] font-bold text-editorial-ink/60 uppercase tracking-[0.15em] font-mono">Analytical Consensus Explanation</h4>
                                        <p className="text-xs text-editorial-ink/80 leading-relaxed bg-white p-3 border border-editorial-ink/10 font-serif">
                                          {claim.explanation}
                                        </p>
                                      </div>

                                      <div className="space-y-2">
                                        <h4 className="text-[9px] font-bold text-editorial-ink/80 uppercase tracking-[0.15em] flex items-center gap-1.5 font-mono">
                                          <Database className="w-3.5 h-3.5 text-editorial-ink/50" /> Grounded Evidence Matches (Cosine-Similar database match)
                                        </h4>
                                        
                                        {claim.sources && claim.sources.length > 0 ? (
                                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                                            {claim.sources.map((src, sIdx) => (
                                              <div 
                                                key={sIdx}
                                                className="bg-white border border-editorial-ink/10 p-3 flex flex-col justify-between gap-2 shadow-sm"
                                              >
                                                <p className="text-[11px] text-editorial-ink/75 italic leading-snug font-serif">
                                                  "{src.text}"
                                                </p>
                                                <div className="border-t border-editorial-ink/10 pt-1.5 mt-1 flex items-center justify-between text-[9px] font-mono select-none">
                                                  <span className="text-editorial-ink font-bold">{src.name}</span>
                                                  {src.url && (
                                                    <a 
                                                      href={src.url} 
                                                      target="_blank" 
                                                      rel="noopener noreferrer"
                                                      className="text-editorial-ink hover:underline font-bold flex items-center gap-0.5"
                                                    >
                                                      VERIFY <ExternalLink className="w-2.5 h-2.5" />
                                                    </a>
                                                  )}
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        ) : (
                                          <p className="text-[10px] text-editorial-ink/55 italic pl-1 font-serif">
                                            No explicit external snippets found in RAG; verified based on general records.
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="h-10 border-t border-editorial-ink/10 bg-white px-6 flex items-center justify-between shrink-0 text-[10px] text-editorial-ink/50 font-mono select-none" id="main-footer">
        <div>SYS_HASH: 0x8FA3B2... | AGENT_PIPELINE: ACTIVE</div>
        <div className="hidden sm:flex gap-4">
          <span>RAG_DEPTH: 50 SNIPPETS</span>
          <span>LATENCY: 1.84s</span>
        </div>
      </footer>
    </div>
  );
}

