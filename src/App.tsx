import React, { useState, useRef, useEffect } from 'react';

// --- Types ---
type Message = {
  id: string;
  role: 'user' | 'agent';
  content: string;
};

// --- Components ---
const MaterialIcon = ({ icon, className = '', filled = false }: { icon: string, className?: string, filled?: boolean }) => (
  <span 
    className={`material-symbols-outlined ${className}`}
    style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
  >
    {icon}
  </span>
);

const Header = ({ currentTab, setCurrentTab }: { currentTab: string, setCurrentTab: (tab: string) => void }) => (
  <header className="fixed top-0 w-full z-50 flex justify-between items-center px-8 h-16 bg-[#0c0e11]/80 backdrop-blur-xl shadow-2xl shadow-black/40">
    <div className="flex items-center gap-8">
      <h1 className="text-2xl font-black tracking-tighter text-[#c6c6c6] uppercase font-headline">ECHO FORGE</h1>
      <nav className="hidden md:flex gap-6 items-center">
        <button onClick={() => setCurrentTab('archive')} className={`transition-colors duration-300 font-headline font-bold tracking-tight text-sm cursor-pointer ${currentTab === 'archive' ? 'text-[#c6c6c6] border-b-2 border-[#c6c6c6]' : 'text-[#454747] hover:text-white'}`}>ARCHIVE</button>
        <button onClick={() => setCurrentTab('studio')} className={`transition-colors duration-300 font-headline font-bold tracking-tight text-sm cursor-pointer ${currentTab === 'studio' ? 'text-[#c6c6c6] border-b-2 border-[#c6c6c6]' : 'text-[#454747] hover:text-white'}`}>STUDIO</button>
        <button className="text-[#454747] hover:text-white transition-colors duration-300 font-headline font-bold tracking-tight text-sm cursor-pointer">NETWORK</button>
      </nav>
    </div>
    <div className="flex items-center gap-4">
      <div className="flex items-center bg-surface-container-high px-3 py-1.5 rounded-full border border-outline-variant/15">
        <MaterialIcon icon="history_edu" className="text-sm text-primary mr-2" />
        <span className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant">v2.4.0-Alpha</span>
      </div>
      <div className="flex gap-2">
        <button className="p-2 text-[#c6c6c6] hover:text-white transition-colors scale-95 active:scale-90 cursor-pointer"><MaterialIcon icon="account_tree" /></button>
        <button className="p-2 text-[#c6c6c6] hover:text-white transition-colors scale-95 active:scale-90 cursor-pointer"><MaterialIcon icon="settings" /></button>
      </div>
      <div className="w-8 h-8 rounded-full bg-primary-container overflow-hidden border border-outline-variant/20">
        <img className="w-full h-full object-cover" alt="Portrait" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCIgAkZM1d1rapJk-BmouwLGVZfUWpqwBtE5mrioyOkug9spO3AhiA1RFdjzW8qSbScZ5exP6qq6ArtRegmmfiOD89fTqNd10YibGUDk_xkc405TOxKBpYRFcjKYkWHgLECmvYV-OndQIyLNA-ru8rXLln3gHAnVd36r_2Akxye3bnpcGnlWUyqfun_9FqGBzIo9jjl9rpWc2g1DmA9K0Zm3C4YXnsx9R_-2KJWUzUWdSnhQgaslu6ELZ73cXlGyP8kSVmIymo7Lzk"/>
      </div>
    </div>
  </header>
);

const StoryMemorySidebar = () => (
  <aside className="w-80 bg-surface-container-low flex flex-col p-6 gap-6 relative border-r border-outline-variant/10 shrink-0">
    <div className="flex items-center justify-between">
      <h2 className="font-headline font-bold text-lg tracking-tight">Story Memory</h2>
      <MaterialIcon icon="more_vert" className="text-outline cursor-pointer hover:text-primary" />
    </div>
    <div className="flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-2">
      {/* Characters */}
      <div className="glass-panel p-4 rounded-xl border border-outline-variant/10">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-on-surface-variant font-label text-[10px] uppercase tracking-tighter">Characters</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-xl">🧍</div>
          <div>
            <p className="font-bold text-sm">Kaito</p>
            <p className="text-xs text-on-surface-variant">Protagonist / Mercenary</p>
          </div>
        </div>
      </div>
      {/* World */}
      <div className="glass-panel p-4 rounded-xl border border-outline-variant/10">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-on-surface-variant font-label text-[10px] uppercase tracking-tighter">World</span>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between p-2 rounded bg-surface-container-highest/40">
            <span className="text-sm font-medium">Neo-Tokyo</span>
            <MaterialIcon icon="public" className="text-xs text-on-surface-variant" />
          </div>
          <p className="text-[11px] text-on-surface-variant leading-relaxed">Rain-slicked neon streets, vertical slums, and corporate cloud-cities.</p>
        </div>
      </div>
      {/* Themes */}
      <div className="glass-panel p-4 rounded-xl border border-outline-variant/10">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-on-surface-variant font-label text-[10px] uppercase tracking-tighter">Themes</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="bg-primary/5 text-primary text-[10px] font-label px-2 py-1 rounded border border-primary/10">Hidden Pain</span>
          <span className="bg-primary/5 text-primary text-[10px] font-label px-2 py-1 rounded border border-primary/10">Cybernetic Ego</span>
          <span className="bg-primary/5 text-primary text-[10px] font-label px-2 py-1 rounded border border-primary/10">Loss</span>
        </div>
      </div>
    </div>
  </aside>
);

const CreativeToolsSidebar = () => (
  <aside className="w-72 bg-surface-container-low border-l border-outline-variant/10 flex flex-col p-6 gap-8 shrink-0">
    <div className="flex flex-col gap-2">
      <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Forge Parameters</span>
      <div className="relative">
        <button className="w-full glass-panel border border-outline-variant/20 px-4 py-3 rounded-xl flex items-center justify-between text-sm cursor-pointer hover:bg-surface-container-highest/50 transition-colors">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            Creative Focus
          </div>
          <MaterialIcon icon="expand_more" className="text-sm" />
        </button>
      </div>
    </div>
    <div className="flex flex-col gap-3">
      <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Synthesis Actions</span>
      <button className="w-full flex items-center gap-3 p-4 rounded-xl bg-surface-container-highest/30 hover:bg-primary/10 hover:text-primary border border-outline-variant/10 transition-all duration-200 group text-left cursor-pointer">
        <MaterialIcon icon="auto_awesome" className="text-lg text-primary group-hover:scale-110 transition-transform" />
        <span className="text-xs font-semibold">Recursive Expansion</span>
      </button>
      <button className="w-full flex items-center gap-3 p-4 rounded-xl bg-surface-container-highest/30 hover:bg-tertiary/10 hover:text-tertiary border border-outline-variant/10 transition-all duration-200 group text-left cursor-pointer">
        <MaterialIcon icon="swords" className="text-lg text-tertiary group-hover:scale-110 transition-transform" />
        <span className="text-xs font-semibold">Stress Test Logic</span>
      </button>
      <button className="w-full flex items-center gap-3 p-4 rounded-xl bg-surface-container-highest/30 hover:bg-primary/10 hover:text-primary border border-outline-variant/10 transition-all duration-200 group text-left cursor-pointer">
        <MaterialIcon icon="movie_filter" className="text-lg group-hover:scale-110 transition-transform" />
        <span className="text-xs font-semibold">Beats & Pacing</span>
      </button>
      <div className="mt-4 pt-4 border-t border-outline-variant/10">
        <button className="w-full flex items-center justify-center gap-3 p-4 rounded-2xl bg-primary text-background hover:brightness-110 transition-all font-headline font-extrabold text-sm uppercase tracking-tight shadow-lg shadow-primary/30 cursor-pointer">
          <MaterialIcon icon="auto_fix_high" />
          Finalize Artifact
        </button>
      </div>
    </div>
    <div className="mt-auto bg-surface-container-highest/50 rounded-3xl p-5 overflow-hidden relative border border-outline-variant/10">
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary/10 rounded-full blur-2xl"></div>
      <p className="font-label text-[10px] text-on-surface-variant uppercase mb-3 font-bold tracking-widest">Efficiency Metrics</p>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-[11px]">
          <span className="text-on-surface-variant">Complexity Index</span>
          <span className="font-bold">High (0.84)</span>
        </div>
        <div className="w-full bg-background h-1.5 rounded-full overflow-hidden">
          <div className="bg-primary w-2/3 h-full"></div>
        </div>
      </div>
    </div>
  </aside>
);

const CriticEngine = () => (
  <div className="w-full flex flex-col gap-8 mt-4">
    <div className="flex items-center justify-center gap-4">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-outline-variant/20 to-transparent"></div>
      <div className="flex items-center gap-3 px-6 py-2 bg-surface-container-low rounded-full border border-outline-variant/10 shadow-lg">
        <MaterialIcon icon="analytics" className="text-tertiary text-lg" />
        <span className="font-label text-xs uppercase tracking-widest font-bold text-on-surface-variant">Logic Synthesis & Analysis</span>
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-outline-variant/20 to-transparent"></div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Intent */}
      <div className="glass-panel p-6 rounded-3xl border border-outline-variant/10 bg-surface-container-low/40 hover:border-primary/20 transition-colors group">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <MaterialIcon icon="target" className="text-primary text-base" />
          </div>
          <span className="font-label text-[11px] uppercase tracking-widest font-bold text-primary">Intent</span>
        </div>
        <p className="text-sm text-on-surface/80 leading-relaxed">Reveal emotional depth through subtle character cues rather than exposition. Aiming for high-impact resonance.</p>
      </div>
      {/* Works */}
      <div className="glass-panel p-6 rounded-3xl border border-outline-variant/10 bg-surface-container-low/40 hover:border-green-400/20 transition-colors group">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-green-400/10 flex items-center justify-center group-hover:bg-green-400/20 transition-colors">
            <MaterialIcon icon="check_circle" className="text-green-400 text-base" />
          </div>
          <span className="font-label text-[11px] uppercase tracking-widest font-bold text-green-400">What Works</span>
        </div>
        <p className="text-sm text-on-surface/80 leading-relaxed">The pacing is excellent; the transition from the action scene to this quiet moment feels earned and cinematic.</p>
      </div>
      {/* Breaks */}
      <div className="glass-panel p-6 rounded-3xl border border-tertiary/20 bg-tertiary/5 relative overflow-hidden group">
        <div className="absolute -top-4 -right-4 p-2 opacity-5">
          <MaterialIcon icon="warning" className="text-6xl text-tertiary" />
        </div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-tertiary/20 flex items-center justify-center">
            <MaterialIcon icon="error" className="text-tertiary text-base" />
          </div>
          <span className="font-label text-[11px] uppercase tracking-widest font-bold text-tertiary">What Breaks</span>
        </div>
        <p className="text-sm text-on-surface/90 leading-relaxed">The sudden confession in scene 4 contradicts the "emotionally avoidant" trait established in the prologue.</p>
      </div>
      {/* Fixes */}
      <div className="glass-panel p-6 rounded-3xl border border-primary/20 bg-primary/5 group">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <MaterialIcon icon="build" className="text-primary text-base" />
          </div>
          <span className="font-label text-[11px] uppercase tracking-widest font-bold text-primary">Proposed Fix</span>
        </div>
        <p className="text-sm text-on-surface leading-relaxed">Replace the direct confession with a nervous physical tic or heavy silence when the topic of family arises.</p>
      </div>
    </div>
  </div>
);

const AudioPlayer = () => (
  <div className="w-full max-w-2xl group flex flex-col gap-4">
    <div className="flex items-center gap-3">
      <MaterialIcon icon="equalizer" className="text-xs text-on-surface-variant" />
      <span className="font-label text-[10px] uppercase tracking-widest font-bold text-on-surface-variant">Neural Voice Generation</span>
    </div>
    <div className="glass-panel p-6 rounded-3xl border border-outline-variant/20 flex items-center gap-6 shadow-xl">
      <button className="w-12 h-12 rounded-full bg-primary text-background flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-primary/20 cursor-pointer">
        <MaterialIcon icon="play_arrow" filled />
      </button>
      <div className="flex-1 flex items-end gap-1.5 h-12 px-4">
        <div className="waveform-bar h-1/4"></div>
        <div className="waveform-bar h-1/2"></div>
        <div className="waveform-bar h-3/4"></div>
        <div className="waveform-bar h-2/3"></div>
        <div className="waveform-bar h-full"></div>
        <div className="waveform-bar h-1/2"></div>
        <div className="waveform-bar h-1/4"></div>
        <div className="waveform-bar h-2/3"></div>
        <div className="waveform-bar h-5/6"></div>
        <div className="waveform-bar h-1/2"></div>
        <div className="waveform-bar h-1/4"></div>
        <div className="waveform-bar h-3/4"></div>
        <div className="waveform-bar h-full"></div>
        <div className="waveform-bar h-2/3"></div>
        <div className="waveform-bar h-1/2"></div>
        <div className="waveform-bar h-1/4"></div>
      </div>
      <span className="font-label text-[10px] font-bold text-on-surface-variant tabular-nums">0:14 / 1:22</span>
    </div>
  </div>
);

const Archive = () => {
  const artifacts = [
    { id: 1, title: "Neon Rain", date: "2026-03-24", image: "https://images.unsplash.com/photo-1605806616949-1e87b487cb2a?q=80&w=800&auto=format&fit=crop", desc: "A cyberpunk detective story set in Neo-Tokyo." },
    { id: 2, title: "Solaris Echo", date: "2026-03-20", image: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=800&auto=format&fit=crop", desc: "Exploration of a sentient star system." },
    { id: 3, title: "The Last Citadel", date: "2026-03-15", image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop", desc: "Fantasy epic about the fall of the high elves." },
    { id: 4, title: "Quantum Drift", date: "2026-03-10", image: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=800&auto=format&fit=crop", desc: "Hard sci-fi focusing on faster-than-light travel consequences." },
    { id: 5, title: "Crimson Sands", date: "2026-03-05", image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=800&auto=format&fit=crop", desc: "Post-apocalyptic survival in a desert wasteland." },
    { id: 6, title: "Abyssal Whisper", date: "2026-02-28", image: "https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?q=80&w=800&auto=format&fit=crop", desc: "Deep sea horror encountering ancient leviathans." },
  ];

  return (
    <div className="flex-1 bg-surface p-8 overflow-y-auto custom-scrollbar">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-8 pb-20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-headline font-extrabold tracking-tight text-on-surface">Artifact Archive</h2>
            <p className="text-on-surface-variant mt-2">Browse previously forged stories and worlds.</p>
          </div>
          <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-full border border-outline-variant/20">
            <MaterialIcon icon="search" className="text-on-surface-variant" />
            <input type="text" placeholder="Search artifacts..." className="bg-transparent border-none focus:outline-none text-sm text-on-surface placeholder:text-outline/50 w-48" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {artifacts.map(art => (
            <div key={art.id} className="glass-panel rounded-3xl border border-outline-variant/20 overflow-hidden group cursor-pointer hover:border-primary/40 transition-all duration-300 hover:-translate-y-1 shadow-lg">
              <div className="h-48 overflow-hidden relative">
                <img src={art.image} alt={art.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                  <span className="font-label text-[10px] uppercase tracking-widest font-bold text-primary bg-black/50 px-2 py-1 rounded backdrop-blur-md border border-white/10">{art.date}</span>
                  <button className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 hover:bg-primary hover:text-background transition-colors">
                    <MaterialIcon icon="arrow_forward" className="text-sm" />
                  </button>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-headline font-bold mb-2 group-hover:text-primary transition-colors">{art.title}</h3>
                <p className="text-sm text-on-surface-variant line-clamp-2">{art.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [currentTab, setCurrentTab] = useState('studio');
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: '1', 
      role: 'user', 
      content: "I want to deepen Kaito's character. He feels a bit too one-dimensional as just a 'mercenary' in this scene. How can we hint at his past without a long flashback?" 
    },
    { 
      id: '2', 
      role: 'agent', 
      content: "Let's explore Kaito's past. Maybe he uses his jokes to deflect questions about his family. It would build that 'Hidden Pain' theme we established in the Neo-Tokyo slums. A simple nervous tic or a heavy silence when his childhood is mentioned could be more powerful than a flashback..." 
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isForging, setIsForging] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isForging]);

  const handleForge = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isForging) return;

    const newUserMsg: Message = { id: Date.now().toString(), role: 'user', content: inputValue };
    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');
    setIsForging(true);

    setTimeout(() => {
      const newAgentMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'agent', 
        content: "I've integrated that adjustment. The pacing feels tighter now, and the subtext carries more weight. Shall we run a stress test on the logic flow for the upcoming confrontation?" 
      };
      setMessages(prev => [...prev, newAgentMsg]);
      setIsForging(false);
    }, 2000);
  };

  return (
    <div className="bg-background text-on-surface selection:bg-primary/30 min-h-screen overflow-hidden flex flex-col font-body">
      <Header currentTab={currentTab} setCurrentTab={setCurrentTab} />
      
      {currentTab === 'studio' ? (
        <>
          <main className="pt-16 flex-1 flex overflow-hidden">
            <StoryMemorySidebar />
        
        <section className="flex-1 bg-surface flex flex-col p-8 overflow-y-auto custom-scrollbar relative" ref={scrollRef}>
          <div className="max-w-4xl mx-auto w-full flex flex-col gap-12 pb-40 items-center">
            
            {/* Orb */}
            <div className="relative w-full flex flex-col items-center py-6">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] animate-pulse-glow"></div>
              <div className="relative group cursor-pointer">
                <div className="absolute -inset-10 bg-primary/20 rounded-full blur-3xl opacity-40 animate-pulse-glow"></div>
                <div className="orb-sphere w-40 h-40 md:w-44 md:h-44 rounded-full relative z-10 animate-orb-breath flex items-center justify-center">
                  <div className="relative flex items-center justify-center">
                    <MaterialIcon icon="auto_awesome" className="text-6xl text-white/90 animate-pulse" />
                    <div className="absolute inset-0 w-full h-full border border-white/10 rounded-full animate-[spin_10s_linear_infinite]"></div>
                    <div className="absolute -top-3 left-1/2 w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_10px_rgba(198,198,198,0.8)]"></div>
                  </div>
                </div>
              </div>
              <div className="mt-8 text-center space-y-2">
                <span className="font-label text-[10px] uppercase tracking-[0.4em] font-bold text-primary opacity-60">Architect Intelligence</span>
                <h3 className="text-2xl font-headline font-extrabold tracking-tight text-on-surface">Echo Forge v2</h3>
              </div>
            </div>

            {/* Chat Thread */}
            <div className="w-full flex flex-col gap-8">
              {messages.map((msg, index) => (
                <div key={msg.id} className={`flex flex-col gap-2 max-w-[85%] ${msg.role === 'user' ? 'items-end self-end' : 'items-start self-start max-w-[90%]'}`}>
                  {msg.role === 'user' ? (
                    <>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Initiator</span>
                        <div className="w-6 h-6 rounded-full bg-surface-container-highest border border-outline-variant/20 flex items-center justify-center overflow-hidden">
                          <img className="w-full h-full object-cover" alt="User" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCIgAkZM1d1rapJk-BmouwLGVZfUWpqwBtE5mrioyOkug9spO3AhiA1RFdjzW8qSbScZ5exP6qq6ArtRegmmfiOD89fTqNd10YibGUDk_xkc405TOxKBpYRFcjKYkWHgLECmvYV-OndQIyLNA-ru8rXLln3gHAnVd36r_2Akxye3bnpcGnlWUyqfun_9FqGBzIo9jjl9rpWc2g1DmA9K0Zm3C4YXnsx9R_-2KJWUzUWdSnhQgaslu6ELZ73cXlGyP8kSVmIymo7Lzk"/>
                        </div>
                      </div>
                      <div className="glass-panel p-5 rounded-3xl rounded-tr-none border border-outline-variant/30 text-on-surface/90 font-body text-base leading-relaxed">
                        {msg.content}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                          <MaterialIcon icon="auto_awesome" className="text-[14px] text-primary" />
                        </div>
                        <span className="font-label text-[10px] uppercase tracking-widest text-primary font-bold">Echo Forge</span>
                      </div>
                      <div className="glass-panel p-8 rounded-[2.5rem] rounded-tl-none border border-primary/20 builder-glow relative overflow-hidden shadow-2xl bg-primary/5">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/40 via-transparent to-transparent"></div>
                        <p className="text-xl font-body leading-relaxed text-on-surface italic">
                          "{msg.content}"
                        </p>
                        <div className="mt-6 flex items-center gap-4">
                          <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-colors cursor-pointer">
                            <MaterialIcon icon="add_circle" className="text-xs text-primary" />
                            <span className="text-[10px] font-label font-bold uppercase tracking-widest text-primary">Adopt Concept</span>
                          </button>
                          <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-highest border border-outline-variant/20 hover:text-primary transition-colors cursor-pointer">
                            <MaterialIcon icon="refresh" className="text-xs" />
                            <span className="text-[10px] font-label font-bold uppercase tracking-widest">Iterate</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
              
              {isForging && (
                 <div className="flex flex-col items-start gap-2 max-w-[90%] self-start">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                        <MaterialIcon icon="auto_awesome" className="text-[14px] text-primary animate-spin" />
                      </div>
                      <span className="font-label text-[10px] uppercase tracking-widest text-primary font-bold">Synthesizing...</span>
                    </div>
                 </div>
              )}
            </div>

            {/* Static Elements from Mockup (Critic & Audio) */}
            <CriticEngine />
            <AudioPlayer />

          </div>
        </section>

        <CreativeToolsSidebar />
      </main>

      {/* Input Bar */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-full max-w-3xl px-6 z-20">
        <form onSubmit={handleForge} className="glass-panel p-2 rounded-3xl border border-outline-variant/30 flex items-center gap-2 shadow-2xl backdrop-blur-2xl ring-1 ring-white/5">
          <button type="button" className="p-4 text-on-surface-variant hover:text-primary transition-colors cursor-pointer">
            <MaterialIcon icon="mic" />
          </button>
          <input 
            className="flex-1 bg-transparent border-none focus:ring-0 focus:outline-none placeholder:text-outline/40 font-body text-base px-2 text-on-surface" 
            placeholder="Whisper to the Forge..." 
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isForging}
          />
          <button 
            type="submit"
            disabled={isForging || !inputValue.trim()}
            className="bg-primary hover:bg-white text-background px-8 py-3 rounded-2xl font-headline font-bold text-sm transition-all flex items-center gap-3 shadow-lg shadow-primary/20 group disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            FORGE
            <MaterialIcon icon="bolt" className={`text-sm ${isForging ? 'animate-spin' : 'group-hover:animate-spin'}`} />
          </button>
        </form>
      </div>

      {/* Bottom Pulse */}
      <div className="fixed bottom-0 left-0 w-full h-[3px] overflow-hidden opacity-30 z-[60] pointer-events-none">
        <div className="flex h-full w-[200%] animate-slide">
          <div className="h-full w-full bg-gradient-to-r from-transparent via-primary to-transparent"></div>
          <div className="h-full w-full bg-gradient-to-r from-transparent via-primary to-transparent"></div>
        </div>
      </div>
      </>
      ) : (
        <main className="pt-16 flex-1 flex overflow-hidden">
          <Archive />
        </main>
      )}
    </div>
  );
}
