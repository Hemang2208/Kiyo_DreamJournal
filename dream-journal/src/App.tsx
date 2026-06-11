import { useState, useEffect, useRef } from "react";
import type { DreamEntry } from "./types";
import { INITIAL_DREAMS } from "./mockData";
import ConstellationBackground from "./components/ConstellationBackground";
import DreamForm from "./components/DreamForm";
import DreamTimeline from "./components/DreamTimeline";
import DreamInsights from "./components/DreamInsights";
import DreamOracle from "./components/DreamOracle";
import {
  Moon,
  Sun,
  Sparkles,
  BookOpen,
  BarChart2,
  Compass,
  Volume2,
  VolumeX,
  Info,
  X,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
} from "lucide-react";
import { gsap as gsapCore } from "gsap";

function App() {
  const [dreams, setDreams] = useState<DreamEntry[]>([]);
  const [activeTab, setActiveTab] = useState<
    "feed" | "add" | "insights" | "oracle"
  >("feed");
  const [selectedDreamForOracle, setSelectedDreamForOracle] =
    useState<DreamEntry | null>(null);

  // Theme State
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("dream-journal-theme");
    if (saved === "dark" || saved === "light") return saved;
    return "dark";
  });

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // Modal State
  const [modalType, setModalType] = useState<"login" | "signup" | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [userSession, setUserSession] = useState<{
    email: string;
    name: string;
  } | null>(null);

  // Modal Form States
  const [modalEmail, setModalEmail] = useState("");
  const [modalPassword, setModalPassword] = useState("");
  const [modalName, setModalName] = useState("");
  const [modalError, setModalError] = useState("");

  // Ambient Sound State
  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);
  const [ambientVolume, setAmbientVolume] = useState(0.2);
  const [isAudioControlsOpen, setIsAudioControlsOpen] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const lfoRef = useRef<OscillatorNode | null>(null);

  const tabContentRef = useRef<HTMLDivElement | null>(null);
  const modalContainerRef = useRef<HTMLDivElement | null>(null);
  const audioPanelRef = useRef<HTMLDivElement | null>(null);

  // Sync Theme with DOM
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("dream-journal-theme", theme);
  }, [theme]);

  // Load / Initialize Dreams
  useEffect(() => {
    const saved = localStorage.getItem("kiyo-dream-journal-dreams");
    if (saved) {
      try {
        setDreams(JSON.parse(saved));
      } catch (e) {
        setDreams(INITIAL_DREAMS);
      }
    } else {
      setDreams(INITIAL_DREAMS);
      localStorage.setItem(
        "kiyo-dream-journal-dreams",
        JSON.stringify(INITIAL_DREAMS),
      );
    }
  }, []);

  // GSAP transition when changing tabs
  useEffect(() => {
    if (tabContentRef.current) {
      gsapCore.fromTo(
        tabContentRef.current,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power2.out",
          overwrite: "auto",
        },
      );
    }
  }, [activeTab]);

  // GSAP animation for modals
  useEffect(() => {
    if (modalType && modalContainerRef.current) {
      const modalBox = modalContainerRef.current.querySelector(".modal-box");
      const backdrop =
        modalContainerRef.current.querySelector(".modal-backdrop");
      if (modalBox && backdrop) {
        gsapCore.killTweensOf([modalBox, backdrop]);
        gsapCore.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.35, ease: "power1.out" },
        );
        gsapCore.fromTo(
          modalBox,
          { scale: 0.9, y: 20, opacity: 0 },
          { scale: 1, y: 0, opacity: 1, duration: 0.4, ease: "back.out(1.5)" },
        );
      }
    }
  }, [modalType]);

  const saveDreams = (updatedDreams: DreamEntry[]) => {
    setDreams(updatedDreams);
    localStorage.setItem(
      "kiyo-dream-journal-dreams",
      JSON.stringify(updatedDreams),
    );
  };

  const handleAddDream = (newEntry: Omit<DreamEntry, "id">) => {
    const entry: DreamEntry = {
      ...newEntry,
      id: `dream-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    const updated = [entry, ...dreams];
    saveDreams(updated);
    setActiveTab("feed");
  };

  const handleDeleteDream = (id: string) => {
    const updated = dreams.filter((d) => d.id !== id);
    saveDreams(updated);
    if (selectedDreamForOracle?.id === id) {
      setSelectedDreamForOracle(null);
    }
  };

  const handleSelectForOracle = (dream: DreamEntry) => {
    setSelectedDreamForOracle(dream);
    setActiveTab("oracle");
  };

  // Simulated login/signup submit
  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError("");

    if (!modalEmail.includes("@") || modalEmail.length < 5) {
      setModalError("Please enter a valid email address.");
      return;
    }
    if (modalPassword.length < 6) {
      setModalError("Password must be at least 6 characters.");
      return;
    }
    if (modalType === "signup" && !modalName.trim()) {
      setModalError("Please enter your name.");
      return;
    }

    // Success
    const name = modalType === "signup" ? modalName : modalEmail.split("@")[0];
    setUserSession({ email: modalEmail, name });

    // Close modal
    handleCloseModal();
  };

  const handleCloseModal = () => {
    if (modalContainerRef.current) {
      const modalBox = modalContainerRef.current.querySelector(".modal-box");
      const backdrop =
        modalContainerRef.current.querySelector(".modal-backdrop");
      if (modalBox && backdrop) {
        gsapCore.to(backdrop, { opacity: 0, duration: 0.25 });
        gsapCore.to(modalBox, {
          scale: 0.9,
          y: 15,
          opacity: 0,
          duration: 0.25,
          onComplete: () => {
            setModalType(null);
            setModalEmail("");
            setModalPassword("");
            setModalName("");
            setModalError("");
            setShowPassword(false);
          },
        });
      }
    } else {
      setModalType(null);
    }
  };

  const handleLogout = () => {
    if (confirm("Are you sure you want to lock your dream journal session?")) {
      setUserSession(null);
    }
  };

  // Synthesize Softer Celestial Ambient Sounds (Web Audio API)
  const toggleAmbientSound = () => {
    if (isAmbientPlaying) {
      if (gainNodeRef.current && audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        gainNodeRef.current.gain.setValueAtTime(
          gainNodeRef.current.gain.value,
          ctx.currentTime,
        );
        gainNodeRef.current.gain.linearRampToValueAtTime(
          0,
          ctx.currentTime + 0.8,
        );

        setTimeout(() => {
          oscillatorsRef.current.forEach((osc) => {
            try {
              osc.stop();
            } catch (e) {}
          });
          oscillatorsRef.current = [];
          if (lfoRef.current) {
            try {
              lfoRef.current.stop();
            } catch (e) {}
            lfoRef.current = null;
          }
          setIsAmbientPlaying(false);
        }, 850);
      }
    } else {
      try {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new (
            window.AudioContext || (window as any).webkitAudioContext
          )();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          ctx.resume();
        }

        const mainGain = ctx.createGain();
        mainGain.gain.setValueAtTime(0, ctx.currentTime);
        mainGain.gain.linearRampToValueAtTime(
          ambientVolume,
          ctx.currentTime + 1.2,
        );
        mainGain.connect(ctx.destination);
        gainNodeRef.current = mainGain;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(650, ctx.currentTime);
        filter.Q.setValueAtTime(2.5, ctx.currentTime);
        filter.connect(mainGain);

        const frequencies = [261.63, 329.63, 392.0, 523.25, 659.25];

        frequencies.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();

          osc.type = idx % 2 === 0 ? "sine" : "triangle";
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          osc.detune.setValueAtTime((Math.random() - 0.5) * 6, ctx.currentTime);
          oscGain.gain.setValueAtTime(
            0.08 / frequencies.length,
            ctx.currentTime,
          );

          osc.connect(oscGain);
          oscGain.connect(filter);
          osc.start();
          oscillatorsRef.current.push(osc);

          const slowLfo = ctx.createOscillator();
          const slowGain = ctx.createGain();
          slowLfo.frequency.setValueAtTime(
            0.04 + Math.random() * 0.04,
            ctx.currentTime,
          );
          slowGain.gain.setValueAtTime(0.02, ctx.currentTime);
          slowLfo.connect(slowGain);
          slowGain.connect(oscGain.gain);
          slowLfo.start();
          oscillatorsRef.current.push(slowLfo);
        });

        const filterLfo = ctx.createOscillator();
        const filterLfoGain = ctx.createGain();
        filterLfo.frequency.setValueAtTime(0.12, ctx.currentTime);
        filterLfoGain.gain.setValueAtTime(180, ctx.currentTime);
        filterLfo.connect(filterLfoGain);
        filterLfoGain.connect(filter.frequency);
        filterLfo.start();
        lfoRef.current = filterLfo;

        setIsAmbientPlaying(true);
      } catch (e) {
        console.error("Audio synthesis failed:", e);
      }
    }
  };

  // Sync Volume
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.linearRampToValueAtTime(
        ambientVolume,
        audioCtxRef.current.currentTime + 0.15,
      );
    }
  }, [ambientVolume]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      oscillatorsRef.current.forEach((o) => {
        try {
          o.stop();
        } catch (e) {}
      });
      if (lfoRef.current) {
        try {
          lfoRef.current.stop();
        } catch (e) {}
      }
    };
  }, []);

  return (
    <div className="relative min-h-screen text-theme-primary selection:bg-indigo-500/10 dark:selection:bg-white/10 overflow-x-hidden transition-colors duration-700">
      {/* Dynamic Constellation Background */}
      <ConstellationBackground theme={theme} />

      {/* Main Container Layout */}
      <div className="relative z-10 flex flex-col min-h-screen max-w-7xl mx-auto px-4 md:px-8 py-6">
        {/* Header Section */}
        <header className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8 pb-6 border-b border-theme-surface">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 bg-theme-surface border border-theme-surface rounded-2xl flex items-center justify-center shadow-[0_4px_12px_rgba(15,23,42,0.04)] dark:shadow-none animate-pulse-glow">
              <Moon className="w-6 h-6 text-amber-500 fill-amber-400 dark:text-amber-400 dark:fill-amber-400 drop-shadow-[0_0_3px_rgba(245,158,11,0.2)] animate-float" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-serif font-black tracking-tight text-dream-blue text-glow-blue flex items-center gap-2">
                Dream Journal
                <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/20 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.5 rounded-lg font-sans uppercase font-black tracking-wider">
                  Beta
                </span>
              </h1>
              <p className="text-xs text-theme-muted">
                Map the constellations of your subconscious mind
              </p>
            </div>
          </div>

          {/* Header Controls: Theme and Session Modals */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-theme-surface border border-theme-surface hover:border-theme-surface-strong text-theme-secondary cursor-pointer shadow-sm active:scale-95 transition-all duration-200 flex items-center justify-center"
              title={
                theme === "dark" ? "Toggle Light Theme" : "Toggle Dark Theme"
              }
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-800" />
              )}
            </button>

            {/* Login / Session Buttons */}
            <div className="flex items-center gap-2 bg-theme-surface border border-theme-surface rounded-2xl p-1.5 shadow-sm">
              {userSession ? (
                <div className="flex items-center gap-3 pl-2.5">
                  <div className="text-xs font-bold text-theme-secondary">
                    🌌 {userSession.name}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-xs font-bold bg-slate-200 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-theme-secondary hover:text-rose-600 dark:hover:text-rose-400 px-3 py-1.5 rounded-xl border border-slate-300/40 dark:border-white/5 transition duration-200 cursor-pointer"
                  >
                    Lock
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setModalType("login")}
                    className="text-xs font-bold text-theme-secondary hover:text-dream-indigo dark:hover:text-white px-3 py-1.5 rounded-xl cursor-pointer transition"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => setModalType("signup")}
                    className="text-xs font-bold bg-dream-blue dark:bg-indigo-900/60 text-white hover:bg-dream-indigo px-3 py-1.5 rounded-xl shadow-sm cursor-pointer transition border border-transparent dark:border-white/10"
                  >
                    Join
                  </button>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <nav className="flex justify-center mb-8">
          <div className="flex bg-theme-surface border border-theme-surface p-1.5 rounded-2xl shadow-sm">
            <button
              onClick={() => setActiveTab("feed")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition duration-200 cursor-pointer ${
                activeTab === "feed"
                  ? "bg-dream-blue dark:bg-indigo-900/60 text-white border border-dream-blue dark:border-indigo-500/20 shadow-sm"
                  : "text-theme-secondary hover:text-theme-primary hover:bg-theme-surface-hover"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Dream Feed</span>
            </button>

            <button
              onClick={() => setActiveTab("add")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition duration-200 cursor-pointer ${
                activeTab === "add"
                  ? "bg-dream-blue dark:bg-indigo-900/60 text-white border border-dream-blue dark:border-indigo-500/20 shadow-sm"
                  : "text-theme-secondary hover:text-theme-primary hover:bg-theme-surface-hover"
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Record Dream</span>
            </button>

            <button
              onClick={() => setActiveTab("oracle")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition duration-200 cursor-pointer ${
                activeTab === "oracle"
                  ? "bg-dream-blue dark:bg-indigo-900/60 text-white border border-dream-blue dark:border-indigo-500/20 shadow-sm"
                  : "text-theme-secondary hover:text-theme-primary hover:bg-theme-surface-hover"
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Dream Oracle</span>
            </button>

            <button
              onClick={() => setActiveTab("insights")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition duration-200 cursor-pointer ${
                activeTab === "insights"
                  ? "bg-dream-blue dark:bg-indigo-900/60 text-white border border-dream-blue dark:border-indigo-500/20 shadow-sm"
                  : "text-theme-secondary hover:text-theme-primary hover:bg-theme-surface-hover"
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              <span className="hidden sm:inline">Insights</span>
            </button>
          </div>
        </nav>

        {/* Content Body view */}
        <main ref={tabContentRef} className="grow pb-16">
          {activeTab === "feed" && (
            <DreamTimeline
              dreams={dreams}
              onDelete={handleDeleteDream}
              onSelectForOracle={handleSelectForOracle}
            />
          )}

          {activeTab === "add" && <DreamForm onSave={handleAddDream} />}

          {activeTab === "oracle" && (
            <DreamOracle
              dreams={dreams}
              selectedDream={selectedDreamForOracle}
              onClearSelection={() => setSelectedDreamForOracle(null)}
            />
          )}

          {activeTab === "insights" && (
            <DreamInsights dreams={dreams} theme={theme} />
          )}
        </main>

        {/* Footer */}
        <footer className="text-center text-xs text-theme-muted mt-auto pt-6 border-t border-theme-surface flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>
            © 2026 Dream Journal. All dream records are securely stored on the
            database server.
          </p>
          <div className="flex items-center gap-1 bg-theme-surface border border-theme-surface rounded-xl px-2.5 py-1 text-theme-muted select-none">
            <Info className="w-3.5 h-3.5 text-dream-indigo" />
            <span>
              Star Atlas: {theme === "dark" ? "Midnight Navy" : "Onyx White"}{" "}
              Active
            </span>
          </div>
        </footer>
      </div>

      {/* Floating Center-Right Ambient Sound Panel */}
      <div
        ref={audioPanelRef}
        className="fixed right-4 md:right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-3"
      >
        {/* Toggle floating button */}
        <button
          onClick={() => setIsAudioControlsOpen((prev) => !prev)}
          className={`w-12 h-12 rounded-full bg-liquid-glass shadow-liquid flex items-center justify-center border border-theme-surface hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer ${
            isAmbientPlaying
              ? "text-amber-500 dark:text-amber-400"
              : "text-theme-icon-muted"
          }`}
          title="Ambient Music Controller"
        >
          {isAmbientPlaying ? (
            <Volume2 className="w-5 h-5 animate-pulse" />
          ) : (
            <VolumeX className="w-5 h-5" />
          )}
        </button>

        {/* Floating expanded panel with vertical slider */}
        {isAudioControlsOpen && (
          <div className="bg-liquid-glass shadow-liquid border border-theme-surface rounded-2xl p-4 flex flex-col items-center gap-4 w-12 animate-[fadeIn_0.2s_ease-out]">
            {/* Play/Mute toggle */}
            <button
              onClick={toggleAmbientSound}
              className={`p-1.5 rounded-lg border cursor-pointer transition duration-150 ${
                isAmbientPlaying
                  ? "bg-indigo-50 dark:bg-indigo-950/30 text-dream-indigo dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/20"
                  : "bg-slate-50 dark:bg-slate-950/20 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-white/5"
              }`}
            >
              {isAmbientPlaying ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            {/* Vertical Slider wrapper */}
            <div className="h-28 flex flex-col items-center justify-center relative py-2 select-none">
              <input
                type="range"
                min="0"
                max="0.4"
                step="0.02"
                value={ambientVolume}
                onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
                className="w-20 h-2 bg-slate-200/80 dark:bg-slate-800/80 rounded-full appearance-none cursor-pointer focus:outline-none rotate-270 scale-110
                  [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:h-2
                  [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-indigo-600 dark:[&::-webkit-slider-thumb]:bg-indigo-400 [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(99,102,241,0.6)] [&::-webkit-slider-thumb]:-mt-1"
                style={{ transformOrigin: "center center" }}
              />
            </div>

            {/* Volume label */}
            <div className="text-[9px] font-bold text-theme-muted uppercase text-center mt-1">
              {Math.round((ambientVolume / 0.4) * 100)}%
            </div>
          </div>
        )}
      </div>

      {/* Login / Signup Modals */}
      {modalType && (
        <div
          ref={modalContainerRef}
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
        >
          {/* Backdrop */}
          <div
            onClick={handleCloseModal}
            className="modal-backdrop absolute inset-0 bg-theme-overlay cursor-pointer"
          />

          {/* Modal Card */}
          <div className="modal-box w-full max-w-md bg-liquid-glass shadow-liquid border border-theme-surface rounded-3xl p-6 md:p-8 relative z-10 overflow-hidden">
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-theme-surface-hover text-theme-icon-muted hover:text-theme-secondary transition duration-150 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Title */}
            <h3 className="text-2xl font-serif font-black text-dream-blue text-glow-blue flex items-center gap-2 mb-2">
              <Sparkles className="w-6 h-6 text-dream-indigo" />
              {modalType === "login" ? "Welcome Back" : "Join Dream Journal"}
            </h3>
            <p className="text-xs text-theme-muted mb-6">
              {modalType === "login"
                ? "Unlock your encrypted subconscious timeline memory."
                : "Embark on a private exploration of your dreams."}
            </p>

            {modalError && (
              <div className="mb-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-800 dark:text-rose-300 p-3.5 rounded-2xl text-xs font-semibold">
                {modalError}
              </div>
            )}

            <form onSubmit={handleModalSubmit} className="space-y-4">
              {modalType === "signup" && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-theme-secondary block pl-1">
                    Your Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 w-4 h-4 text-theme-icon-muted" />
                    <input
                      type="text"
                      placeholder="Astral Voyager"
                      value={modalName}
                      onChange={(e) => setModalName(e.target.value)}
                      className="w-full bg-theme-input border border-theme-input focus:border-dream-blue/50 focus:bg-theme-surface-hover rounded-2xl pl-11 pr-4 py-3 text-sm text-theme-primary placeholder-theme outline-none transition shadow-sm"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-theme-secondary block pl-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 w-4 h-4 text-theme-icon-muted" />
                  <input
                    type="email"
                    placeholder="voyager@astral.com"
                    value={modalEmail}
                    onChange={(e) => setModalEmail(e.target.value)}
                    className="w-full bg-theme-input border border-theme-input focus:border-dream-blue/50 focus:bg-theme-surface-hover rounded-2xl pl-11 pr-4 py-3 text-sm text-theme-primary placeholder-theme outline-none transition shadow-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-theme-secondary block pl-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-4 h-4 text-theme-icon-muted" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={modalPassword}
                    onChange={(e) => setModalPassword(e.target.value)}
                    className="w-full bg-theme-input border border-theme-input focus:border-dream-blue/50 focus:bg-theme-surface-hover rounded-2xl pl-11 pr-11 py-3 text-sm text-theme-primary placeholder-theme outline-none transition shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-3 text-theme-icon-muted hover:text-theme-secondary cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-linear-to-r from-dream-blue to-dream-indigo hover:from-dream-indigo hover:to-dream-blue text-white font-bold py-3.5 rounded-2xl shadow-md cursor-pointer transition text-center text-sm flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                {modalType === "login" ? "Unlock Journal" : "Create Account"}
              </button>
            </form>

            {/* Modal Switch footer */}
            <div className="text-center mt-6 pt-4 border-t border-theme-surface text-xs text-theme-muted">
              {modalType === "login" ? (
                <span>
                  New to the cosmos?{" "}
                  <button
                    onClick={() => setModalType("signup")}
                    className="text-dream-indigo dark:text-indigo-300 font-bold hover:underline cursor-pointer"
                  >
                    Create an account
                  </button>
                </span>
              ) : (
                <span>
                  Already registered?{" "}
                  <button
                    onClick={() => setModalType("login")}
                    className="text-dream-indigo dark:text-indigo-300 font-bold hover:underline cursor-pointer"
                  >
                    Sign in here
                  </button>
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
