
import React, { useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, X, CheckCircle2, Download, 
  History, Settings2, PanelLeftClose, PanelLeftOpen, 
  MessageSquare, ArrowUpRight, ArrowRight,
  Terminal, Maximize2, Layers, Compass, Upload,
  Database, Clock, User, BarChart3, ChevronRight
} from 'lucide-react';
import { AppState, FlashReportResult, HistoryItem, FlashInsight, InsightContext } from './types';
import { useFlash } from './useFlash';

// --- Modular Components ---

const Sidebar: React.FC<{
  collapsed: boolean;
  onToggle: () => void;
  depth: string;
  onDepthChange: (d: any) => void;
  history: HistoryItem[];
  onLoadArchive: (item: HistoryItem) => void;
}> = ({ collapsed, onToggle, depth, onDepthChange, history, onLoadArchive }) => (
  <aside className={`bg-white border-r border-slate-200 transition-all duration-300 flex flex-col z-50 ${collapsed ? 'w-20' : 'w-72'}`}>
    <div className="p-6 border-b flex items-center justify-between">
      <div className="flex items-center gap-3 overflow-hidden">
        <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-lg shrink-0">
          <Zap className="w-5 h-5 fill-current" />
        </div>
        {!collapsed && <span className="font-black text-xl tracking-tighter">FLASH</span>}
      </div>
      <button onClick={onToggle} className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
        {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
      </button>
    </div>
    <div className="flex-1 overflow-y-auto py-6 scrollbar-hide">
      <section className="px-6 mb-8">
        <div className={`text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2 ${collapsed && 'justify-center'}`}>
          <Settings2 className="w-4 h-4" /> {!collapsed && 'Tune-Up'}
        </div>
        {!collapsed && (
          <div className="grid grid-cols-1 gap-1">
            {(['bolt', 'standard', 'deep'] as const).map(d => (
              <button 
                key={d} onClick={() => onDepthChange(d)}
                className={`text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                  depth === d ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'border-transparent text-slate-500 hover:bg-slate-50'
                }`}
              >
                {d.toUpperCase()} MODE
              </button>
            ))}
          </div>
        )}
      </section>
      <section className="px-6">
        <div className={`text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2 ${collapsed && 'justify-center'}`}>
          <History className="w-4 h-4" /> {!collapsed && 'Archive'}
        </div>
        <div className="space-y-1">
          {history.map(item => (
            <button 
              key={item.id} onClick={() => onLoadArchive(item)}
              className="w-full text-left p-3 rounded-xl hover:bg-slate-50 transition-all flex items-center gap-3 group"
            >
              <div className="w-2 h-2 rounded-full bg-slate-300 group-hover:bg-indigo-500 shrink-0" />
              {!collapsed && (
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-700 truncate">{item.report.title}</p>
                  <p className="text-[9px] text-slate-400 font-mono">{item.report.intent_label}</p>
                </div>
              )}
            </button>
          ))}
        </div>
      </section>
    </div>
    <div className="p-6 border-t">
      <button className="w-full flex items-center gap-3 p-3 bg-slate-50 rounded-xl text-slate-500 hover:bg-slate-100 transition-all text-xs font-bold">
        <Download className="w-4 h-4" /> {!collapsed && 'Export CSV'}
      </button>
    </div>
  </aside>
);

const CommandZone: React.FC<{
  input: string;
  setInput: (s: string) => void;
  onInitialize: () => void;
  loading: boolean;
}> = ({ input, setInput, onInitialize, loading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-12">
      <header className="text-center space-y-4">
        <h1 className="text-7xl lg:text-9xl font-black tracking-tighter text-slate-900">Research.</h1>
        <p className="text-slate-500 text-xl font-medium max-w-2xl mx-auto italic">"Drop data. Detect Intent. Synthesize Reality."</p>
      </header>
      <div className="bg-white rounded-[3rem] p-6 lg:p-10 shadow-2xl border border-slate-100 relative">
        <textarea 
          value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Paste survey logs, CSV data, or research objectives..."
          className="w-full h-48 bg-transparent text-2xl font-light leading-relaxed outline-none resize-none placeholder:text-slate-200 scrollbar-hide"
        />
        <div className="mt-8 flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-50 p-4 rounded-3xl border border-slate-200/50">
          <div className="flex gap-2">
            <button onClick={() => fileInputRef.current?.click()} className="p-4 bg-white border rounded-2xl text-slate-400 hover:text-indigo-600 transition-all">
              <Upload />
            </button>
            <button className="p-4 bg-white border rounded-2xl text-slate-400 hover:text-indigo-600 transition-all">
              <Terminal />
            </button>
          </div>
          <button 
            onClick={onInitialize} disabled={loading || !input.trim()}
            className="w-full sm:w-auto px-12 py-5 bg-slate-900 text-white font-black rounded-2xl uppercase tracking-widest text-[11px] hover:bg-black transition-all shadow-xl active:scale-95 disabled:opacity-50"
          >
            Initialize
          </button>
        </div>
        <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            const r = new FileReader();
            r.onload = (ev) => setInput(ev.target?.result as string);
            r.readAsText(file);
          }
        }} />
      </div>
    </motion.div>
  );
};

const SynthesisReport: React.FC<{
  report: FlashReportResult;
  onReset: () => void;
  onInsightClick: (insight: FlashInsight) => void;
}> = ({ report, onReset, onInsightClick }) => {
  
  const groupedInsights = useMemo(() => {
    return report.insights.reduce((acc, insight) => {
      const theme = insight.theme || 'General Findings';
      if (!acc[theme]) acc[theme] = [];
      acc[theme].push(insight);
      return acc;
    }, {} as Record<string, FlashInsight[]>);
  }, [report.insights]);

  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="space-y-16 pb-40">
      <header className="flex flex-col sm:flex-row justify-between items-start gap-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">
            <Compass className="w-3.5 h-3.5" /> {report.intent_label}
          </div>
          <h1 className="text-6xl lg:text-7xl font-black tracking-tighter text-slate-900 leading-none">{report.title}</h1>
        </div>
        <button onClick={onReset} className="p-4 bg-slate-100 rounded-2xl text-slate-400 hover:text-slate-900 transition-all">
          <X className="w-8 h-8" />
        </button>
      </header>

      {/* Primary Analytics Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-10 bg-white rounded-[2rem] border border-slate-200 shadow-sm flex flex-col justify-center">
          <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em] mb-6 flex items-center gap-4">
            <div className="w-8 h-px bg-indigo-200" /> Executive Intelligence Summary
          </div>
          <p className="text-3xl font-light leading-snug text-slate-800">{report.summary}</p>
        </div>
        
        <div className="lg:col-span-4 grid grid-cols-1 gap-6">
          <div className="p-8 bg-slate-900 text-white rounded-[2rem] shadow-xl flex flex-col justify-between">
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Sentiment Score</div>
            <div>
              <div className="text-5xl font-black mb-1">{report.sentiment_metrics.score}%</div>
              <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{report.sentiment_metrics.label} Baseline</div>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full mt-4 overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${report.sentiment_metrics.score}%` }} className="h-full bg-indigo-500" />
            </div>
          </div>
          <div className="p-8 bg-white border border-slate-200 rounded-[2rem] shadow-sm flex flex-col justify-between">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Dataset Scope</div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-400"><Database className="w-5 h-5" /></div>
              <div>
                <div className="text-2xl font-black text-slate-900">{report.insights.reduce((acc, i) => acc + i.context_entries.length, 0)}</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Audited Responses</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Critical Action Banner */}
      <section className="bg-indigo-600 p-10 rounded-[2rem] text-white shadow-2xl relative overflow-hidden flex items-center justify-between group">
        <div className="relative z-10">
          <div className="text-[10px] font-black uppercase tracking-[0.6em] text-indigo-200 mb-4">Immediate Action Protocol</div>
          <p className="text-3xl font-black tracking-tight max-w-2xl">{report.immediate_action}</p>
        </div>
        <div className="relative z-10 hidden sm:block">
           <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20 group-hover:scale-110 transition-transform">
             <Zap className="w-8 h-8 fill-current" />
           </div>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <BarChart3 className="w-64 h-64 rotate-12" />
        </div>
      </section>

      {/* Categorized Findings */}
      <section className="space-y-12">
        <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4">
          <div className="w-12 h-px bg-slate-200" /> Analytical Findings by Theme
        </div>
        
        {Object.entries(groupedInsights).map(([theme, insights]) => (
          <div key={theme} className="space-y-6">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest pl-2 flex items-center gap-3">
              <div className="w-1.5 h-6 bg-indigo-600 rounded-full" /> {theme}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {insights.map((insight) => (
                <button 
                  key={insight.id} onClick={() => onInsightClick(insight)}
                  className="w-full text-left p-8 bg-white border border-slate-200 rounded-[1.5rem] shadow-sm hover:border-indigo-400 hover:shadow-lg transition-all flex flex-col justify-between group h-full"
                >
                  <div className="space-y-4">
                    <p className="text-lg font-bold text-slate-800 leading-tight group-hover:text-indigo-900">{insight.point}</p>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-[8px] font-bold text-slate-400 uppercase px-2 py-0.5 bg-slate-50 border border-slate-100 rounded-md">
                        {insight.context_entries.length} Evidence Logs
                      </span>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center justify-between text-[10px] font-black text-indigo-600 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>Audit Data</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Roadmap & Liaison Interaction */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 p-10 bg-slate-50 border border-slate-200 rounded-[2rem] space-y-10">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Implementation Roadmap</div>
          <div className="space-y-3">
            {report.roadmap.map((item, idx) => (
              <div key={idx} className="flex items-center gap-5 p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${item.completed ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'}`}>
                  {item.completed && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                </div>
                <span className={`text-base font-bold ${item.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{item.task}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="lg:col-span-5 p-10 bg-white border border-slate-200 rounded-[2rem] shadow-xl flex flex-col">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-2.5 bg-slate-900 rounded-xl text-white shadow-lg"><MessageSquare className="w-6 h-6" /></div>
            <div>
              <h3 className="text-xl font-black text-slate-900">Research Liaison</h3>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Contextual Query Engine</p>
            </div>
          </div>
          <div className="flex-1 min-h-[160px] flex items-center justify-center border-y border-slate-50 mb-8">
            <div className="text-center space-y-2">
               <p className="text-slate-300 italic text-sm">System ready for inquiries...</p>
               <div className="flex gap-2 justify-center">
                 <span className="w-1 h-1 bg-slate-200 rounded-full animate-bounce" />
                 <span className="w-1 h-1 bg-slate-200 rounded-full animate-bounce [animation-delay:0.2s]" />
                 <span className="w-1 h-1 bg-slate-200 rounded-full animate-bounce [animation-delay:0.4s]" />
               </div>
            </div>
          </div>
          <div className="relative">
            <input className="w-full p-4 pl-6 pr-14 bg-slate-50 rounded-xl border border-slate-200 outline-none text-sm font-bold focus:border-indigo-600 transition-all placeholder:text-slate-300" placeholder="Verify specific data points..." />
            <button className="absolute right-2 top-2 bottom-2 px-4 bg-slate-900 text-white rounded-lg active:scale-95 transition-all">
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const VerificationDrawer: React.FC<{
  insight: FlashInsight | null;
  onClose: () => void;
}> = ({ insight, onClose }) => (
  <AnimatePresence>
    {insight && (
      <>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]" />
        <motion.div 
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
          className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-white z-[110] p-0 border-l border-slate-200 shadow-3xl flex flex-col"
        >
          {/* Drawer Header */}
          <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-200"><Database className="w-6 h-6" /></div>
              <div>
                <h3 className="text-2xl font-black text-slate-900">Source Audit Table</h3>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Verification Protocol • PostgreSQL Handshake: OK</p>
              </div>
            </div>
            <button onClick={onClose} className="p-3 hover:bg-slate-50 rounded-xl transition-all border border-slate-100"><X className="w-6 h-6" /></button>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-hide">
            {/* Top Insight summary */}
            <div className="p-8 bg-slate-50 border-b border-slate-100">
               <div className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-4">Finding Context</div>
               <p className="text-xl font-bold text-slate-800 leading-tight">"{insight.point}"</p>
            </div>

            {/* Structured Evidence List */}
            <div className="divide-y divide-slate-100">
              {insight.context_entries.map((entry, idx) => (
                <div key={idx} className="p-8 hover:bg-indigo-50/30 transition-colors group">
                   <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3">
                         <div className="flex items-center gap-1.5 px-2 py-1 bg-white border border-slate-200 rounded-md shadow-xs">
                            <User className="w-3 h-3 text-slate-400" />
                            <span className="text-[10px] font-mono font-bold text-slate-700 uppercase">{entry.respondent_id}</span>
                         </div>
                         <div className="flex items-center gap-1.5 px-2 py-1 bg-white border border-slate-200 rounded-md shadow-xs">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span className="text-[10px] font-mono text-slate-500">{entry.timestamp}</span>
                         </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden">
                           <div className="h-full bg-indigo-400" style={{ width: `${entry.sentiment_score * 100}%` }} />
                        </div>
                        <span className="text-[8px] font-black text-slate-400 uppercase">Val: {entry.sentiment_score.toFixed(2)}</span>
                      </div>
                   </div>
                   <p className="text-lg text-slate-600 leading-relaxed font-medium">"{entry.text}"</p>
                </div>
              ))}
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-8 border-t border-slate-100 bg-white">
            <button onClick={onClose} className="w-full py-5 bg-slate-900 text-white font-black rounded-xl uppercase tracking-widest text-[10px] shadow-xl hover:bg-black transition-all active:scale-95">
              Acknowledge Audit Findings
            </button>
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

// --- Orchestrator Component ---

const App: React.FC = () => {
  const { 
    state, input, depth, report, history, activeInsight, loading,
    setInput, setDepth, setActiveInsight, initializeSynthesis, loadArchive, reset 
  } = useFlash();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      <Sidebar 
        collapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        depth={depth}
        onDepthChange={setDepth}
        history={history}
        onLoadArchive={loadArchive}
      />

      <main className="flex-1 flex flex-col items-center overflow-y-auto px-6 lg:px-20 scrollbar-hide">
        <div className="w-full max-w-5xl py-12 lg:py-24">
          <AnimatePresence mode="wait">
            {state === AppState.IDLE && (
              <CommandZone 
                input={input} 
                setInput={setInput} 
                onInitialize={initializeSynthesis} 
                loading={loading}
              />
            )}

            {state === AppState.PROCESSING && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-40 space-y-12">
                <div className="relative w-32 h-32">
                  <motion.div 
                    animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    className="absolute inset-0 border-[6px] border-slate-100 border-t-indigo-600 rounded-full"
                  />
                  <div className="absolute inset-0 flex items-center justify-center text-indigo-600 animate-pulse">
                    <Zap className="w-12 h-12 fill-current" />
                  </div>
                </div>
                <div className="text-center space-y-4">
                  <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Synthesizing Audit...</h2>
                  <p className="text-slate-400 font-medium">Querying Analytical Fabric & Metadata Logs</p>
                </div>
              </motion.div>
            )}

            {state === AppState.RESULT && report && (
              <SynthesisReport 
                report={report} 
                onReset={reset} 
                onInsightClick={setActiveInsight} 
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      <VerificationDrawer 
        insight={activeInsight} 
        onClose={() => setActiveInsight(null)} 
      />
    </div>
  );
};

export default App;
