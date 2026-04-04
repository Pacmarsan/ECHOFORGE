import React, { useState, useRef, useEffect } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
import mammoth from 'mammoth';

// --- Types ---
type Message = {
  id: string;
  role: 'user' | 'agent';
  content: string;
  mode?: string;
  ui_content?: string;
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

const StoryMemorySidebar = ({ memory, onUpload }: { memory: any, onUpload: (text: string) => void }) => {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const extension = file.name.split('.').pop()?.toLowerCase();

    try {
        if (extension === 'pdf') {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            let fullText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map((item: any) => item.str).join(' ');
                fullText += pageText + '\\n';
            }
            onUpload(fullText);
        } else if (extension === 'docx' || extension === 'doc') {
            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer });
            onUpload(result.value);
        } else {
            const reader = new FileReader();
            reader.onload = (ev) => {
              if (ev.target?.result && typeof ev.target.result === 'string') {
                onUpload(ev.target.result);
              }
            };
            reader.readAsText(file);
        }
    } catch (err) {
        console.error("Document parsing failed", err);
        alert("Failed to parse document: " + file.name);
    }
    
    e.target.value = '';
  };

  return (
  <aside className="w-80 bg-surface-container-low flex flex-col p-6 gap-6 relative border-r border-outline-variant/10 shrink-0">
    <div className="flex items-center justify-between">
      <h2 className="font-headline font-bold text-lg tracking-tight">Story Memory</h2>
      <MaterialIcon icon="more_vert" className="text-outline cursor-pointer hover:text-primary" />
    </div>

    {/* Document Upload Button */}
    <div className="relative overflow-hidden group shrink-0">
      <input 
        type="file" 
        accept=".txt,.md,.pdf,.doc,.docx" 
        onChange={handleFileChange} 
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
      />
      <div className="glass-panel w-full border border-primary/30 group-hover:border-primary/60 bg-primary/5 group-hover:bg-primary/10 transition-all rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer outline-dashed outline-1 outline-primary/20 outline-offset-2">
        <MaterialIcon icon="upload_file" className="text-primary text-2xl group-hover:-translate-y-1 transition-transform" />
        <span className="text-xs font-bold text-primary uppercase tracking-widest">Upload Manuscript</span>
      </div>
    </div>

    <div className="flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-2">
      {/* Characters */}
      <div className="glass-panel p-4 rounded-xl border border-outline-variant/10">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-on-surface-variant font-label text-[10px] uppercase tracking-tighter">Characters</span>
        </div>
        {memory?.characters?.length > 0 ? memory.characters.map((c: any, i: number) => (
          <div key={i} className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-xl">🧍</div>
            <div>
              <p className="font-bold text-sm">{c.name}</p>
              <p className="text-xs text-on-surface-variant line-clamp-1">{c.traits?.[0] || 'Unknown'} - {c.arc}</p>
            </div>
          </div>
        )) : <span className="text-xs text-outline">Empty</span>}
      </div>
      {/* World */}
      <div className="glass-panel p-4 rounded-xl border border-outline-variant/10">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-on-surface-variant font-label text-[10px] uppercase tracking-tighter">World</span>
        </div>
        <div className="flex flex-col gap-2">
          {memory?.world?.length > 0 ? memory.world.map((w: any, i: number) => (
            <div key={i} className="text-[11px] text-on-surface-variant leading-relaxed p-2 rounded bg-surface-container-highest/40">{w}</div>
          )) : <span className="text-xs text-outline">Empty</span>}
        </div>
      </div>
      {/* Themes */}
      <div className="glass-panel p-4 rounded-xl border border-outline-variant/10">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-on-surface-variant font-label text-[10px] uppercase tracking-tighter">Themes</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {memory?.themes?.length > 0 ? memory.themes.map((t: string, i: number) => (
            <span key={i} className="bg-primary/5 text-primary text-[10px] font-label px-2 py-1 rounded border border-primary/10">{t}</span>
          )) : <span className="text-xs text-outline">Empty</span>}
        </div>
      </div>
    </div>
  </aside>
  );
};

const CreativeToolsSidebar = ({ onFinalize, isFinalizing, isForging }: { onFinalize: () => void, isFinalizing: boolean, isForging: boolean }) => (
  <aside className="w-72 bg-surface-container-low border-l border-outline-variant/10 flex flex-col p-6 gap-8 shrink-0 overflow-y-auto custom-scrollbar">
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
    
    <div className="flex flex-col gap-3 mt-auto">
      <div className="pt-4 border-t border-outline-variant/10">
        <button onClick={onFinalize} disabled={isFinalizing} className={`w-full flex items-center justify-center gap-2 p-4 rounded-xl ${isForging || isFinalizing ? 'bg-surface-container-highest cursor-wait' : 'bg-primary hover:brightness-110 cursor-pointer shadow-lg shadow-primary/30'} text-background transition-all font-headline font-extrabold text-xs uppercase tracking-tight`}>
          <MaterialIcon icon={isFinalizing ? "loop" : "auto_stories"} className={`shrink-0 ${isFinalizing ? "animate-spin" : ""}`} />
          <span className="truncate">{isFinalizing ? "Snapshotting..." : "Archive Story"}</span>
        </button>
      </div>
    </div>
  </aside>
);

const Archive = ({ onLoad }: { onLoad: (data: any) => void }) => {
  const [snapshots, setSnapshots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const API = 'https://echo-forge-worker.pacmargraphics.workers.dev';

  useEffect(() => {
    fetch(`${API}/archive`)
      .then(res => res.json())
      .then(data => { setSnapshots(data); setLoading(false); })
      .catch(err => { console.error(err); setLoading(false); });
  }, []);

  const handleContinue = async (name: string) => {
    setLoadingId(name);
    try {
      const res = await fetch(`${API}/archive/load`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      const data = await res.json();
      if (data.memory) {
        onLoad(data);
      }
    } catch (err) {
      console.error("Failed to load session", err);
    }
    setLoadingId(null);
  };

  return (
    <div className="flex-1 bg-surface p-8 overflow-y-auto custom-scrollbar">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-8 pb-20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-headline font-extrabold tracking-tight text-on-surface">Story Archive</h2>
            <p className="text-on-surface-variant mt-2">Resume a previously forged story where you left off.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading && <p className="text-on-surface-variant">Loading Archives...</p>}
          {!loading && snapshots.length === 0 && (
            <div className="col-span-full text-center py-16">
              <MaterialIcon icon="auto_stories" className="text-6xl text-outline/30 mb-4" />
              <p className="text-on-surface-variant text-lg">No saved stories yet.</p>
              <p className="text-outline text-sm mt-1">Use "Save Session" in the Studio to archive your work.</p>
            </div>
          )}
          {snapshots.map(snap => (
            <div key={snap.id} className="glass-panel rounded-3xl border border-outline-variant/20 overflow-hidden group hover:border-primary/40 transition-all duration-300 hover:-translate-y-1 shadow-lg">
              <div className="h-32 relative bg-gradient-to-br from-primary/10 via-surface-container-highest to-tertiary/10 flex items-center justify-center">
                <MaterialIcon icon="auto_stories" className="text-5xl text-primary/30 group-hover:text-primary/60 transition-colors" />
                <div className="absolute top-3 right-3">
                  <span className="font-label text-[10px] uppercase tracking-widest font-bold text-primary bg-black/50 px-2 py-1 rounded backdrop-blur-md border border-white/10">{snap.date}</span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-headline font-bold mb-3 group-hover:text-primary transition-colors truncate">{snap.title}</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="text-[10px] font-label font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    {snap.characters} Characters
                  </span>
                  <span className="text-[10px] font-label font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-tertiary/10 text-tertiary border border-tertiary/20">
                    {snap.themes} Themes
                  </span>
                  <span className="text-[10px] font-label font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-secondary/10 text-secondary border border-secondary/20">
                    {snap.messages} Messages
                  </span>
                </div>
                <button onClick={() => handleContinue(snap.id)} disabled={loadingId === snap.id} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary/10 hover:bg-primary/20 border border-primary/30 rounded-xl text-sm font-bold text-primary transition-all cursor-pointer disabled:opacity-50">
                  <MaterialIcon icon={loadingId === snap.id ? "hourglass_empty" : "play_arrow"} className={`text-base ${loadingId === snap.id ? 'animate-spin' : ''}`} />
                  {loadingId === snap.id ? 'Loading...' : 'Continue Story'}
                </button>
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
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isForging, setIsForging] = useState(false);
  const [agentState, setAgentState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [memory, setMemory] = useState<any>({ characters: [], themes: [], world: [] });
  const [isFinalizing, setIsFinalizing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const API = 'https://echo-forge-worker.pacmargraphics.workers.dev';

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isForging]);

  // Shared helper: process a response packet (play audio, update memory, add message)
  const processAgentResponse = async (data: any) => {
    if (!data || !data.packet) {
      setIsForging(false);
      setAgentState('idle');
      return;
    }

    const packet = data.packet;
    if (data.memory) setMemory(data.memory);

    setIsForging(false);
    setAgentState('speaking');

    // Add agent message to transcript
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'agent',
      content: packet.speech_transcript || 'Processing complete.',
      mode: packet.mode,
      ui_content: packet.ui_content
    }]);

    // Play audio via ElevenLabs
    if (packet.speech_transcript) {
      try {
        const res = await fetch(`${API}/performance`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: packet.speech_transcript })
        });
        if (res.ok) {
          const blob = await res.blob();
          const audioUrl = URL.createObjectURL(blob);
          if (audioRef.current) {
            audioRef.current.src = audioUrl;
            audioRef.current.play();
            audioRef.current.onended = () => setAgentState('idle');
          }
        } else {
          setAgentState('idle');
        }
      } catch (err) {
        console.error("Audio playback failed", err);
        setAgentState('idle');
      }
    } else {
      setAgentState('idle');
    }
  };

  const handleFinalize = async () => {
    setIsFinalizing(true);
    try {
      const name = prompt("Enter a name for this story snapshot:", `Story_${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`);
      if (!name) {
        setIsFinalizing(false);
        return;
      }
      await fetch(`${API}/finalize`, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ session_id: 'forge_session_1', name }) 
      });
      alert("Story successfully archived!");
    } catch(e) { console.error(e); }
    setIsFinalizing(false);
  };

  const handleLoadArchive = (data: any) => {
    setMemory(data.memory);
    setMessages(data.messages);
    setCurrentTab('studio');
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not natively supported in this browser. Please type or use Chrome/Edge.");
      return;
    }
    
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    
    setAgentState('listening');
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    
    recognition.onresult = (event: any) => {
      const transcriptResult = event.results[0][0].transcript;
      setInputValue(transcriptResult);
      handleForge(undefined, transcriptResult);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setAgentState('idle');
    };

    recognition.onend = () => {
      setAgentState(prev => prev === 'listening' ? 'idle' : prev);
    };

    recognition.start();
  };

  const handleForge = async (e?: React.FormEvent, overrideTranscript?: string) => {
    e?.preventDefault();
    
    if (isForging || agentState === 'speaking') {
       if (audioRef.current) {
         audioRef.current.pause();
         audioRef.current.currentTime = 0;
       }
       setIsForging(false);
       setAgentState('idle');
       fetch(`${API}/interrupt`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: 'forge_session_1' })}).catch(e=>console.error('Interrupt failed', e));
    }

    const transcript = overrideTranscript || inputValue;
    const newUserMsg: Message = { id: Date.now().toString(), role: 'user', content: transcript };
    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');

    setIsForging(true);
    setAgentState('thinking');

    try {
      const res = await fetch(`${API}/conversation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: 'forge_session_1', transcript })
      });
      const data = await res.json();
      await processAgentResponse(data);
    } catch (error) {
       console.error("Failed to reach Echo Forge Core:", error);
       setIsForging(false);
       setAgentState('idle');
    }
  };

  const handleDocumentUpload = async (text: string) => {
    setIsForging(true);
    setAgentState('thinking');
    
    const newUserMsg: Message = { id: Date.now().toString(), role: 'user', content: "[Manuscript Uploaded for Critic Engine]" };
    setMessages(prev => [...prev, newUserMsg]);

    try {
      const res = await fetch(`${API}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: 'forge_session_1', manuscript_text: text })
      });
      const data = await res.json();
      await processAgentResponse(data);
    } catch (error) {
       console.error("Failed to reach Echo Forge Core:", error);
       setIsForging(false);
       setAgentState('idle');
    }
  };

  return (
    <div className="bg-background text-on-surface selection:bg-primary/30 min-h-screen overflow-hidden flex flex-col font-body">
      <Header currentTab={currentTab} setCurrentTab={setCurrentTab} />
      
      {currentTab === 'studio' ? (
        <>
          <main className="pt-16 flex-1 flex overflow-hidden">
            <StoryMemorySidebar memory={memory} onUpload={handleDocumentUpload} />
        
          <div className="flex-1 bg-surface flex flex-col relative overflow-hidden">
            <section className="flex-1 p-8 overflow-y-auto custom-scrollbar" ref={scrollRef}>
              <div className="max-w-4xl mx-auto w-full flex flex-col gap-12 pb-8 items-center">
            
            {/* Orb (ElevenLabs Agent Mic) */}
            <div className={`relative w-full flex flex-col items-center py-6 transition-all duration-500 ${agentState === 'idle' ? 'opacity-70 scale-95' : 'opacity-100 scale-100'}`}>
              <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] ${agentState === 'speaking' ? 'animate-[pulse_1s_ease-in-out_infinite]' : 'animate-pulse-glow'}`}></div>
              <div className="relative group cursor-pointer" onClick={startListening}>
                <div className={`absolute -inset-10 bg-primary/20 rounded-full blur-3xl opacity-40 ${agentState === 'thinking' ? 'animate-[spin_3s_linear_infinite]' : 'animate-pulse-glow'}`}></div>
                <div className={`orb-sphere w-40 h-40 md:w-44 md:h-44 rounded-full relative z-10 ${agentState === 'speaking' ? 'animate-pulse shadow-[0_0_50px_rgba(var(--primary-rgb),0.6)]' : 'animate-orb-breath'} flex items-center justify-center transition-all duration-300`}>
                  <div className="relative flex items-center justify-center">
                    <MaterialIcon icon={agentState === 'listening' ? "mic" : (agentState === 'speaking' ? "graphic_eq" : "auto_awesome")} className={`text-6xl text-white/90 ${agentState === 'thinking' ? 'animate-spin' : (agentState === 'speaking' ? 'animate-pulse' : '')}`} />
                    <div className={`absolute inset-0 w-full h-full border ${agentState === 'speaking' ? 'border-primary' : 'border-white/10'} rounded-full ${agentState === 'thinking' ? 'animate-[spin_2s_linear_infinite]' : 'animate-[spin_10s_linear_infinite]'}`}></div>
                    <div className={`absolute -top-3 left-1/2 w-1.5 h-1.5 ${agentState === 'listening' ? 'bg-red-500' : 'bg-primary'} rounded-full shadow-[0_0_10px_rgba(198,198,198,0.8)]`}></div>
                  </div>
                </div>
              </div>
              <div className="mt-8 text-center space-y-2">
                <span className="font-label text-[10px] uppercase tracking-[0.4em] font-bold text-primary opacity-60">Architect Intelligence • {agentState.toUpperCase()}</span>
                <h3 className="text-2xl font-headline font-extrabold tracking-tight text-on-surface">Echo Forge v2</h3>
              </div>
              {/* Hidden Audio Element for ElevenLabs Stream */}
              <audio ref={audioRef} className="hidden" />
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
                        <span className="font-label text-[10px] uppercase tracking-widest text-primary font-bold">Echo Forge {msg.mode ? `[${msg.mode}]` : ''}</span>
                      </div>
                      <div className={`glass-panel p-8 rounded-[2.5rem] rounded-tl-none border ${msg.mode === 'Critic' ? 'border-tertiary/40 bg-tertiary/5' : 'border-primary/20 bg-primary/5'} builder-glow relative overflow-hidden shadow-2xl`}>
                        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${msg.mode === 'Critic' ? 'from-tertiary/40' : 'from-primary/40'} via-transparent to-transparent`}></div>
                        
                        <div className="text-sm font-body leading-relaxed text-on-surface whitespace-pre-wrap">
                          {msg.ui_content || <span className="italic text-on-surface/80">"{msg.content}"</span>}
                        </div>
                        
                        <div className="mt-6 flex items-center gap-4">
                          <button onClick={() => handleForge(undefined, `I want to adopt and confirm the concept you just proposed. Lock it into the story canon and memory.`)} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-colors cursor-pointer">
                            <MaterialIcon icon="add_circle" className="text-xs text-primary" />
                            <span className="text-[10px] font-label font-bold uppercase tracking-widest text-primary">Adopt Concept</span>
                          </button>
                          <button onClick={() => handleForge(undefined, `Iterate on your last response. Refine it, go deeper, and make it stronger.`)} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-highest border border-outline-variant/20 hover:text-primary transition-colors cursor-pointer">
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

          </div>
        </section>

        <div className="w-full px-6 py-4 pb-6 bg-gradient-to-t from-surface via-surface to-transparent shrink-0 z-20">
          <div className="max-w-4xl mx-auto glass-panel p-5 rounded-3xl border border-outline-variant/30 flex flex-col gap-2 shadow-2xl backdrop-blur-2xl ring-1 ring-white/5 h-40 overflow-y-auto custom-scrollbar">
            <h4 className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant font-bold sticky top-0 bg-[#0c0e11]/80 backdrop-blur-md pb-2 mb-1 z-10">Live Transcription Log</h4>
            {messages.length === 0 && <span className="text-on-surface-variant italic text-sm mt-2">Voice transcription standing by. Click the Orb to begin speaking...</span>}
            <div className="flex flex-col gap-1.5 mt-1">
              {messages.filter(m => m.content).map((msg, i) => (
                <div key={msg.id} className="text-sm font-body leading-relaxed flex gap-3">
                  <span className={`font-bold shrink-0 ${msg.role === 'user' ? 'text-primary' : 'text-on-surface-variant'}`}>
                    {msg.role === 'user' ? 'YOU' : 'FORGE'}
                  </span>
                  <span className="text-on-surface/90">
                    {msg.content}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <CreativeToolsSidebar onFinalize={handleFinalize} isFinalizing={isFinalizing} isForging={isForging} />
    </main>
    </>
    ) : (
      <main className="pt-16 flex-1 flex overflow-hidden">
        <Archive onLoad={handleLoadArchive} />
      </main>
    )}

    {/* Bottom Pulse */}
    <div className="fixed bottom-0 left-0 w-full h-[3px] overflow-hidden opacity-30 z-50 pointer-events-none">
      <div className="flex h-full w-[200%] animate-slide">
        <div className="h-full w-full bg-gradient-to-r from-transparent via-primary to-transparent"></div>
        <div className="h-full w-full bg-gradient-to-r from-transparent via-primary to-transparent"></div>
      </div>
    </div>
  </div>
  );
}
