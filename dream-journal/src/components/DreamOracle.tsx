import React, { useState, useEffect, useRef } from "react";
import type { DreamEntry } from "../types";
import {
  Sparkles,
  Compass,
  Moon,
  RefreshCw,
  BookOpen,
  Star,
} from "lucide-react";
import { gsap } from "gsap";

interface DreamOracleProps {
  dreams: DreamEntry[];
  selectedDream: DreamEntry | null;
  onClearSelection: () => void;
}

interface InterpretationResult {
  core: string;
  symbols: { name: string; meaning: string }[];
  advice: string;
}

const SYMBOL_DICTIONARY: Record<string, string> = {
  flying:
    "Symbolises freedom, liberation from earthly boundaries, and rising above current struggles. It suggests a desire to see things from a higher, broader perspective.",
  falling:
    "Represents feelings of vulnerability, insecurity, or a perceived loss of control in your waking life. It is an invitation to let go of control and surrender to flow.",
  water:
    "Represents the realm of emotions and the deep subconscious. Calm water indicates peace and clarity, while turbulent water suggests emotional overload or deep-seated anxiety.",
  chase:
    "Suggests that you are running away from a problem, a feeling, or an aspect of yourself in waking life. What pursues you is often a shadow self seeking integration.",
  forest:
    "An ancient archetype of the subconscious mind. Entering a forest signals a period of self-exploration and searching for hidden truths within yourself.",
  school:
    "Reflects performance anxiety, self-judgment, or fear of being evaluated. It indicates you may feel unprepared for an upcoming life test or decision.",
  exam: "Represents anxiety regarding your performance, fear of failure, or a feeling of being scrutinized. It calls for self-compassion and recognizing your competence.",
  space:
    "Represents infinite possibilities, cosmic curiosity, expansion of consciousness, and seeking a deeper, spiritual meaning in your journey.",
  clocks:
    "Signals an acute awareness of passing time, pressures, or a feeling of running out of time. It encourages aligning with internal cycles rather than external demands.",
  animals:
    "Symbolise raw instincts, primitive emotions, or archetypal energy. Friendly animals denote harmony with your nature, while aggressive animals signify suppressed drives.",
  wisdom:
    "Indicates connection to your higher self or inner guidance. It shows that the answers you seek are already accessible within you.",
  moon: "Represents the feminine archetype, intuition, shadow elements, and the cyclical nature of life. A glowing moon indicates high intuitive flow.",
  beach:
    "The threshold between the conscious mind (land) and the deep subconscious (ocean). It points to a transition state or emotional healing.",
  mirrors:
    "Symbolise self-reflection, identity questioning, or facing aspects of yourself you hide. What you see in the mirror is the key to your self-image.",
  clouds:
    "Represent changing thoughts, spiritual aspiration, or temporary confusion. Floating above them points to detachment and clarity.",
  darkness:
    "Represents the unknown, fears, or the shadow. It invites you to shine the light of awareness on parts of your life you avoid looking at.",
  candy:
    "Points to a desire for instant gratification, sweet memories, or a reminder to enjoy simple pleasures, though sometimes associated with avoiding serious tasks.",
};

export const DreamOracle: React.FC<DreamOracleProps> = ({
  dreams,
  selectedDream,
  onClearSelection,
}) => {
  const [activeDreamId, setActiveDreamId] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [interpretation, setInterpretation] =
    useState<InterpretationResult | null>(null);

  const crystalBallRef = useRef<HTMLDivElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  // Sync with selectedDream from timeline
  useEffect(() => {
    if (selectedDream) {
      setActiveDreamId(selectedDream.id);
      generateInterpretation(selectedDream);
    } else if (dreams.length > 0 && !activeDreamId) {
      setActiveDreamId(dreams[0].id);
    }
  }, [selectedDream, dreams]);

  const activeDream = dreams.find((d) => d.id === activeDreamId) || null;

  const loadingTexts = [
    "Consulting ancient archetypes...",
    "Analyzing emotional currents...",
    "Deciphering subconscious symbols...",
    "Seeking astral alignments...",
    "Weaving psychological tapestry...",
  ];

  // GSAP animation for crystal ball when analyzing
  useEffect(() => {
    if (isAnalyzing && crystalBallRef.current) {
      const orb = crystalBallRef.current.querySelector(".crystal-orb");
      const outerGlow = crystalBallRef.current.querySelector(".crystal-glow");

      gsap.killTweensOf([orb, outerGlow]);

      // Spin and scale breathing animation
      gsap.to(orb, {
        rotation: 360,
        repeat: -1,
        duration: 3,
        ease: "none",
      });

      gsap.fromTo(
        outerGlow,
        { scale: 0.9, opacity: 0.4 },
        {
          scale: 1.15,
          opacity: 0.8,
          duration: 1.2,
          repeat: -1,
          yoyo: true,
          ease: "power1.inOut",
        },
      );
    }
  }, [isAnalyzing]);

  // GSAP animation for interpretation result on load
  useEffect(() => {
    if (interpretation && resultsRef.current) {
      const sections = resultsRef.current.querySelectorAll(".reveal-section");
      gsap.fromTo(
        sections,
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" },
      );
    }
  }, [interpretation]);

  const generateInterpretation = (dream: DreamEntry) => {
    setIsAnalyzing(true);
    setInterpretation(null);
    setLoadingStep(0);

    const interval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev >= loadingTexts.length - 1) {
          clearInterval(interval);
          finishInterpretation(dream);
          return prev;
        }
        return prev + 1;
      });
    }, 450);
  };

  const finishInterpretation = (dream: DreamEntry) => {
    const foundSymbols: { name: string; meaning: string }[] = [];

    dream.tags.forEach((tag) => {
      const normalized = tag.toLowerCase().trim();
      if (SYMBOL_DICTIONARY[normalized]) {
        foundSymbols.push({
          name: normalized,
          meaning: SYMBOL_DICTIONARY[normalized],
        });
      }
    });

    if (foundSymbols.length === 0) {
      Object.entries(SYMBOL_DICTIONARY).forEach(([keyword, meaning]) => {
        if (
          dream.description.toLowerCase().includes(keyword) &&
          foundSymbols.length < 3
        ) {
          foundSymbols.push({ name: keyword, meaning });
        }
      });
    }

    if (foundSymbols.length === 0) {
      if (dream.type === "nightmare") {
        foundSymbols.push({
          name: "fear",
          meaning:
            "Indicates resistance to change or avoidance of a challenging situation in waking life. Facing the fear in the dream is the path to resolution.",
        });
      } else if (dream.type === "lucid") {
        foundSymbols.push({
          name: "agency",
          meaning:
            "Lucid awareness points to high mental clarity, control over your destiny, and alignment with your true intentions.",
        });
      } else {
        foundSymbols.push({
          name: "subconscious",
          meaning:
            "The language of your sleeping mind communicating in metaphors. It highlights details you might overlook during your busy waking hours.",
        });
      }
    }

    let core = "";
    let advice = "";

    if (dream.type === "nightmare") {
      core = `Your dreamscape reflects high-intensity emotional processing, likely sparked by stress or unresolved tension in waking life. The mood of "${dream.mood}" combined with a lucidity of ${dream.lucidity} indicates that your subconscious is actively trying to work through a challenging hurdle.`;
      advice =
        "Consider what you might be avoiding in your waking life. Nightmares are not warnings of danger, but invitations to face areas where you feel powerless. Try writing down a peaceful resolution to this dream before sleeping tonight.";
    } else if (dream.type === "lucid") {
      core = `A powerful assertion of consciousness. Achieving lucidity level ${dream.lucidity} indicates high cognitive control, self-awareness, and mental adaptability. The theme suggests you are taking control of your life narrative or feel highly aligned with your path.`;
      advice =
        "Use your high lucidity capacity to set clear intentions before sleep. In waking life, translate this control into taking bold steps toward your personal goals—you have the power to shape your reality.";
    } else if (dream.type === "recurring") {
      core = `A recurring pattern indicating that your subconscious has locked onto a core lesson that has not yet been fully integrated. The repetition is an anchor, urging you to pay attention to the specific symbols presented.`;
      advice =
        "Notice what triggers this dream. Is there a repeating emotional pattern in your waking life that matches this mood? Journaling about this theme in detail can help resolve the underlying loop.";
    } else {
      if (dream.mood === "peaceful" || dream.mood === "happy") {
        core = `A restorative dreamscape filled with positive psychological resonance. This suggests your emotional state is finding harmony, and you are experiencing a state of inner integration and recovery.`;
        advice =
          "Carry this peaceful feeling into your day. Meditate on the symbols in this dream, as they represent internal resources and anchors of strength that you can tap into when stressed.";
      } else {
        core = `A standard exploratory dream processing daily events and subtle emotional undertones. The feeling of "${dream.mood}" indicates minor tension or questioning that is resolving itself in your sleep.`;
        advice =
          "Keep logging your dreams. Pay attention to how your daily activities influence these nighttime patterns. Minor concerns are often cleared during these standard dream states.";
      }
    }

    setInterpretation({ core, symbols: foundSymbols, advice });
    setIsAnalyzing(false);
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-liquid-glass shadow-liquid border border-theme-surface rounded-3xl p-6 md:p-8 relative">
      {/* Glow bar */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-dream-blue/60 to-transparent opacity-100" />

      <h2 className="text-3xl font-serif font-black text-dream-blue dark:text-white mb-6 flex items-center gap-3 text-glow-blue">
        <Compass className="w-7 h-7 text-dream-indigo animate-[spin_20s_linear_infinite]" />
        The Dream Oracle
      </h2>

      {dreams.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="w-12 h-12 text-theme-icon-muted mx-auto mb-4 animate-float" />
          <h3 className="text-xl font-serif font-black text-theme-secondary mb-2">
            The Oracle is Silent
          </h3>
          <p className="text-sm text-theme-muted">
            Write down your first dream in the journal to receive symbolic and
            psychological interpretations.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Selector */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-theme-secondary block">
              Select a Dream to Interpret
            </label>
            <div className="flex gap-3">
              <select
                value={activeDreamId}
                onChange={(e) => {
                  setActiveDreamId(e.target.value);
                  setInterpretation(null);
                  onClearSelection();
                }}
                className="w-full bg-theme-input border border-theme-input focus:border-dream-blue/50 focus:bg-theme-surface-hover rounded-2xl px-4 py-3 text-theme-primary outline-none cursor-pointer transition duration-200 shadow-sm dream-select"
              >
                {dreams.map((d) => (
                  <option
                    key={d.id}
                    value={d.id}
                    className="dark:bg-[#0d0a1b] dark:text-slate-200"
                  >
                    {d.date} — {d.title} ({d.type})
                  </option>
                ))}
              </select>

              {selectedDream && (
                <button
                  onClick={onClearSelection}
                  className="bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-theme-secondary px-3 rounded-2xl text-xs font-semibold border border-slate-300/60 dark:border-white/5 cursor-pointer shadow-sm"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Active Dream Preview Card */}
          {activeDream && !interpretation && !isAnalyzing && (
            <div className="bg-theme-surface border border-theme-surface rounded-2xl p-5 space-y-3 shadow-inner">
              <div className="flex justify-between items-start">
                <h3 className="text-lg font-serif font-black text-theme-secondary">
                  {activeDream.title}
                </h3>
                <span className="text-xs bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/20 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-lg font-bold">
                  {activeDream.type}
                </span>
              </div>
              <p className="text-sm text-theme-secondary leading-relaxed italic">
                "{activeDream.description}"
              </p>
              {activeDream.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeDream.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs text-dream-indigo dark:text-indigo-300 font-bold"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Interpret Button */}
          {activeDream && !isAnalyzing && !interpretation && (
            <button
              onClick={() => generateInterpretation(activeDream)}
              className="w-full bg-gradient-to-r from-dream-blue to-dream-indigo hover:from-dream-indigo hover:to-dream-blue dark:from-indigo-900/60 dark:to-indigo-950/60 dark:hover:from-indigo-800/70 dark:hover:to-indigo-900/70 text-white font-semibold py-4 rounded-2xl shadow-md hover:shadow-lg hover:-translate-y-0.5 transition duration-200 cursor-pointer flex items-center justify-center gap-2.5 border border-transparent dark:border-white/10"
            >
              <Sparkles className="w-5 h-5 text-amber-400 dark:text-amber-400" />
              Interpret in Crystal Ball
            </button>
          )}

          {/* Loading Animation (Crystal Ball) */}
          {isAnalyzing && (
            <div className="py-12 flex flex-col items-center justify-center space-y-6">
              {/* Liquid glass crystal ball */}
              <div
                ref={crystalBallRef}
                className="relative w-28 h-28 flex items-center justify-center"
              >
                {/* Glowing aura */}
                <div className="crystal-glow absolute inset-0 rounded-full bg-gradient-to-tr from-blue-300/30 via-indigo-300/20 to-amber-300/30 dark:from-indigo-500/20 dark:via-purple-500/10 dark:to-amber-500/15 blur-[4px] shadow-[0_0_20px_rgba(141,162,246,0.15)]" />
                {/* Ball sphere */}
                <div className="crystal-orb absolute inset-1.5 rounded-full bg-theme-surface backdrop-blur-md border border-theme-surface flex items-center justify-center shadow-[inset_0_4px_12px_rgba(255,255,255,0.95),_0_10px_20px_rgba(11,37,69,0.06)] dark:shadow-[inset_0_4px_12px_rgba(255,255,255,0.05),_0_10px_25px_rgba(0,0,0,0.4)]">
                  <Moon className="w-8 h-8 text-amber-500 dark:text-amber-400 fill-amber-400" />
                </div>
              </div>

              <div className="space-y-1.5 text-center">
                <p className="text-base text-theme-secondary font-serif font-bold">
                  {loadingTexts[loadingStep]}
                </p>
                <div className="w-48 bg-slate-200/50 dark:bg-slate-800/40 h-1.5 rounded-full overflow-hidden border border-slate-300/30 dark:border-white/5 mx-auto">
                  <div
                    className="h-full bg-dream-blue dark:bg-indigo-500 rounded-full transition-all duration-300"
                    style={{
                      width: `${((loadingStep + 1) / loadingTexts.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Interpretation Result */}
          {interpretation && activeDream && (
            <div ref={resultsRef} className="space-y-6 pt-2">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-theme-surface pb-3">
                <div className="flex items-center gap-2 text-glow-blue">
                  <Star className="w-5 h-5 text-amber-500 dark:text-amber-400 fill-amber-400 animate-pulse" />
                  <span className="font-serif font-black text-lg text-theme-secondary">
                    Oracle's Revelation
                  </span>
                </div>
                <button
                  onClick={() => generateInterpretation(activeDream)}
                  className="text-xs text-dream-indigo dark:text-indigo-300 hover:text-dream-blue dark:hover:text-white flex items-center gap-1.5 transition font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Re-Consult
                </button>
              </div>

              {/* Core analysis */}
              <div className="reveal-section space-y-2">
                <h4 className="text-xs font-bold text-theme-muted uppercase tracking-wider">
                  Subconscious Core
                </h4>
                <p className="text-sm text-theme-secondary leading-relaxed bg-indigo-50/35 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl p-4 shadow-sm">
                  {interpretation.core}
                </p>
              </div>

              {/* Symbols breakdown */}
              <div className="reveal-section space-y-3">
                <h4 className="text-xs font-bold text-theme-muted uppercase tracking-wider">
                  Symbolic Alignments
                </h4>
                <div className="grid grid-cols-1 gap-3">
                  {interpretation.symbols.map((sym) => (
                    <div
                      key={sym.name}
                      className="flex gap-4 bg-theme-surface border border-theme-surface rounded-2xl p-3.5 shadow-sm"
                    >
                      <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-950/45 flex items-center justify-center text-dream-blue dark:text-indigo-300 font-bold text-xs select-none">
                        #{sym.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm font-black text-theme-secondary capitalize">
                          #{sym.name}
                        </div>
                        <div className="text-xs text-theme-muted leading-relaxed">
                          {sym.meaning}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Oracle's Counsel */}
              <div className="reveal-section space-y-2">
                <h4 className="text-xs font-bold text-theme-muted uppercase tracking-wider">
                  Oracle's Counsel
                </h4>
                <p className="text-sm text-amber-800 dark:text-amber-300 leading-relaxed bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl p-4 italic shadow-sm">
                  "{interpretation.advice}"
                </p>
              </div>

              {/* Back button */}
              <button
                onClick={() => setInterpretation(null)}
                className="reveal-section w-full bg-slate-100 dark:bg-slate-900/60 hover:bg-slate-200 dark:hover:bg-slate-800 text-theme-secondary font-bold py-3 rounded-2xl border border-slate-200 dark:border-white/5 transition duration-200 cursor-pointer text-center text-sm shadow-sm"
              >
                Close Revelation
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default DreamOracle;
