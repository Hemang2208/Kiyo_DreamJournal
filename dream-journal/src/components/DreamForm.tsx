import React, { useState, useEffect, useRef } from "react";
import type { DreamEntry, DreamType, MoodType } from "../types";
import { Sparkles, Calendar, Plus, X, Moon, AlertCircle } from "lucide-react";
import { gsap } from "gsap";

interface DreamFormProps {
  onSave: (entry: Omit<DreamEntry, "id">) => void;
}

const PRESET_TAGS = [
  "flying",
  "falling",
  "water",
  "forest",
  "chase",
  "school",
  "animals",
  "family",
  "space",
  "magic",
];

const MOODS: {
  type: MoodType;
  emoji: string;
  label: string;
  color: string;
  border: string;
  bg: string;
}[] = [
  {
    type: "peaceful",
    emoji: "🌌",
    label: "Peaceful",
    color: "text-indigo-800 dark:text-indigo-300",
    border: "border-indigo-200 dark:border-indigo-900/40",
    bg: "bg-indigo-50/60 dark:bg-indigo-950/20",
  },
  {
    type: "happy",
    emoji: "🌟",
    label: "Happy",
    color: "text-amber-800 dark:text-amber-300",
    border: "border-amber-200 dark:border-amber-900/40",
    bg: "bg-amber-50/60 dark:bg-amber-950/20",
  },
  {
    type: "neutral",
    emoji: "☁️",
    label: "Neutral",
    color: "text-slate-800 dark:text-slate-300",
    border: "border-slate-200 dark:border-white/5",
    bg: "bg-slate-50/60 dark:bg-slate-900/20",
  },
  {
    type: "chaotic",
    emoji: "🌪️",
    label: "Chaotic",
    color: "text-purple-800 dark:text-purple-300",
    border: "border-purple-200 dark:border-purple-900/40",
    bg: "bg-purple-50/60 dark:bg-purple-950/20",
  },
  {
    type: "anxious",
    emoji: "😰",
    label: "Anxious",
    color: "text-rose-800 dark:text-rose-300",
    border: "border-rose-200 dark:border-rose-900/40",
    bg: "bg-rose-50/60 dark:bg-rose-950/20",
  },
];

const TYPES: {
  type: DreamType;
  label: string;
  desc: string;
  color: string;
  bg: string;
}[] = [
  {
    type: "normal",
    label: "Normal",
    desc: "Standard dream experience",
    color:
      "text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/5 hover:border-slate-400 dark:hover:border-white/15",
    bg: "bg-slate-50/40 dark:bg-slate-900/30",
  },
  {
    type: "lucid",
    label: "Lucid",
    desc: "Conscious and in control",
    color:
      "text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-950/30 hover:border-amber-400 dark:hover:border-amber-700/50",
    bg: "bg-amber-50/20 dark:bg-amber-950/10",
  },
  {
    type: "nightmare",
    label: "Nightmare",
    desc: "Disturbing or frightening",
    color:
      "text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-950/30 hover:border-rose-400 dark:hover:border-rose-700/50",
    bg: "bg-rose-50/20 dark:bg-rose-950/10",
  },
  {
    type: "recurring",
    label: "Recurring",
    desc: "Familiar dream patterns",
    color:
      "text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-950/30 hover:border-indigo-400 dark:hover:border-indigo-700/50",
    bg: "bg-indigo-50/20 dark:bg-indigo-950/10",
  },
];

export const DreamForm: React.FC<DreamFormProps> = ({ onSave }) => {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [type, setType] = useState<DreamType>("normal");
  const [lucidity, setLucidity] = useState<number>(3);
  const [mood, setMood] = useState<MoodType>("neutral");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [error, setError] = useState("");

  const containerRef = useRef<HTMLDivElement | null>(null);

  // GSAP animation on mount
  useEffect(() => {
    if (containerRef.current) {
      const fields = containerRef.current.querySelectorAll(".animate-field");
      gsap.fromTo(
        fields,
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power2.out" },
      );
    }
  }, []);

  const handleAddTag = (tagText: string) => {
    const trimmed = tagText.trim().toLowerCase();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please provide a title for your dreamscape.");
      return;
    }
    if (!description.trim()) {
      setError("Please describe what happened in your dream.");
      return;
    }

    onSave({
      title: title.trim(),
      date,
      description: description.trim(),
      type,
      lucidity,
      mood,
      tags,
    });

    setTitle("");
    setDate(new Date().toISOString().split("T")[0]);
    setDescription("");
    setType("normal");
    setLucidity(3);
    setMood("neutral");
    setTags([]);
    setError("");
  };

  return (
    <div
      ref={containerRef}
      className="w-full max-w-5xl mx-auto bg-liquid-glass shadow-liquid border border-theme-surface rounded-3xl p-6 md:p-8 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-theme-surface-border to-transparent opacity-100" />

      <h2 className="text-3xl font-serif font-black text-dream-blue dark:text-white mb-6 flex items-center gap-3 text-glow-blue animate-field">
        <Sparkles className="w-7 h-7 text-dream-indigo animate-float" />
        Record Your Dreamscape
      </h2>

      {error && (
        <div className="mb-6 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-800 dark:text-rose-300 p-4 rounded-2xl flex items-center gap-3 text-sm animate-pulse-glow">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title & Date */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-field">
          <div className="md:col-span-2 space-y-2">
            <label className="text-sm font-semibold text-theme-secondary block">
              Dream Title
            </label>
            <input
              type="text"
              placeholder="e.g. Flight over Neon City..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-theme-input border border-theme-input focus:border-dream-blue/50 focus:bg-theme-surface-hover rounded-2xl px-4 py-3 text-theme-primary placeholder-theme outline-none transition duration-200 shadow-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-theme-secondary block flex items-center gap-2">
              <Calendar className="w-4 h-4 text-dream-indigo" /> Date of Dream
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-theme-input border border-theme-input focus:border-dream-blue/50 focus:bg-theme-surface-hover rounded-2xl px-4 py-3 text-theme-primary outline-none transition duration-200 shadow-sm"
            />
          </div>
        </div>

        {/* Dream Type Selector */}
        <div className="space-y-2 animate-field">
          <label className="text-sm font-semibold text-theme-secondary block">
            Dream Category
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {TYPES.map((t) => (
              <button
                key={t.type}
                type="button"
                onClick={() => setType(t.type)}
                className={`p-3 rounded-2xl border text-left transition duration-200 cursor-pointer shadow-sm ${
                  type === t.type
                    ? "bg-dream-blue/10 dark:bg-indigo-950/30 border-dream-blue/60 dark:border-indigo-500/40 text-dream-blue dark:text-indigo-300 font-bold ring-1 ring-dream-blue/20 dark:ring-indigo-500/20"
                    : `${t.bg} ${t.color}`
                }`}
              >
                <div className="text-sm">{t.label}</div>
                <div className="text-[10px] opacity-70 mt-1 leading-snug">
                  {t.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2 animate-field">
          <label className="text-sm font-semibold text-theme-secondary block">
            Dream Description
          </label>
          <textarea
            placeholder="Write down every detail you can recall... colors, feelings, shapes, people, sounds..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="w-full bg-theme-input border border-theme-input focus:border-dream-blue/50 focus:bg-theme-surface-hover rounded-2xl p-4 text-theme-primary placeholder-theme outline-none transition duration-200 resize-y shadow-sm"
          />
        </div>

        {/* Mood and Lucidity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-field">
          {/* Mood Selector */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-theme-secondary block">
              Dream Mood
            </label>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.type}
                  type="button"
                  onClick={() => setMood(m.type)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-2xl border text-sm transition duration-250 cursor-pointer shadow-sm ${
                    mood === m.type
                      ? "bg-dream-blue dark:bg-indigo-900 text-white border-dream-blue dark:border-indigo-500/40 font-semibold"
                      : `${m.bg} ${m.border} ${m.color} hover:border-slate-400 dark:hover:border-white/15`
                  }`}
                >
                  <span>{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Lucidity Rating */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-theme-secondary block">
              Lucidity Level:{" "}
              <span className="text-dream-indigo dark:text-indigo-300 font-bold">
                {lucidity}/5
              </span>
            </label>
            <div className="flex items-center gap-3 bg-white/30 dark:bg-slate-900/40 border border-slate-200/60 dark:border-white/5 rounded-2xl px-4 py-2 w-fit shadow-inner">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLucidity(lvl)}
                  className="p-1 cursor-pointer transition-transform duration-200 hover:scale-125"
                >
                  <Moon
                    className={`w-6 h-6 ${
                      lvl <= lucidity
                        ? "text-amber-500 fill-amber-400 dark:text-amber-400 dark:fill-amber-400 drop-shadow-[0_0_2px_rgba(245,158,11,0.3)]"
                        : "text-slate-300 dark:text-slate-700 hover:text-slate-400 dark:hover:text-slate-600"
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="text-[11px] text-theme-muted">
              {lucidity === 1 &&
                "☁️ Completely passive. Just watching a movie."}
              {lucidity === 2 && "✨ Slightly aware that it was a dream."}
              {lucidity === 3 &&
                "🔮 Realized it was a dream but could not control it."}
              {lucidity === 4 &&
                "🌌 Active dream control; could modify surroundings."}
              {lucidity === 5 &&
                "🌟 Master lucid control. Full environmental and self agency."}
            </p>
          </div>
        </div>

        {/* Tags */}
        <div className="space-y-2 animate-field">
          <label className="text-sm font-semibold text-theme-secondary block">
            Dream Themes / Tags
          </label>
          <div className="flex flex-wrap gap-2 mb-3 min-h-[36px] p-2 bg-white/20 dark:bg-slate-950/20 border border-slate-200/80 dark:border-white/5 rounded-2xl shadow-inner">
            {tags.length === 0 && (
              <span className="text-xs text-theme-muted px-2 py-1 select-none">
                No tags added yet. Select presets below or type one...
              </span>
            )}
            {tags.map((t) => (
              <span
                key={t}
                className="flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/40 text-indigo-800 dark:text-indigo-300 px-2.5 py-1 rounded-xl text-xs"
              >
                <span>#{t}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(t)}
                  className="hover:text-rose-600 dark:hover:text-rose-400 text-indigo-400 dark:text-indigo-500 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add theme tag..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddTag(tagInput);
                }
              }}
              className="bg-theme-input border border-theme-input focus:border-dream-blue/50 focus:bg-theme-surface-hover rounded-2xl px-4 py-2 text-sm text-theme-primary placeholder-theme outline-none transition duration-200 flex-grow shadow-sm"
            />
            <button
              type="button"
              onClick={() => handleAddTag(tagInput)}
              className="bg-indigo-50 dark:bg-indigo-950/35 border border-indigo-200 dark:border-indigo-900/40 hover:bg-dream-blue dark:hover:bg-indigo-900 hover:text-white text-dream-indigo dark:text-indigo-300 rounded-2xl px-4 py-2 flex items-center justify-center cursor-pointer transition duration-200 shadow-sm"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-2">
            <span className="text-[11px] text-theme-muted block mb-1">
              Preset Themes:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_TAGS.map((t) => {
                const active = tags.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      active ? handleRemoveTag(t) : handleAddTag(t)
                    }
                    className={`text-xs px-2.5 py-1 rounded-xl border transition duration-200 cursor-pointer shadow-sm ${
                      active
                        ? "bg-dream-blue/10 dark:bg-indigo-950/40 border-dream-blue dark:border-indigo-500/50 text-dream-blue dark:text-indigo-300 font-bold"
                        : "bg-white/40 dark:bg-slate-900/30 border-slate-200 dark:border-white/5 text-slate-500 dark:text-slate-400 hover:border-dream-blue/30 dark:hover:border-indigo-500/20 hover:text-dream-indigo dark:hover:text-indigo-300"
                    }`}
                  >
                    #{t}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-dream-blue to-dream-indigo hover:from-dream-indigo hover:to-dream-blue dark:from-indigo-900/60 dark:to-indigo-950/60 hover:shadow-lg dark:hover:from-indigo-800/70 dark:hover:to-indigo-900/70 text-white font-semibold py-3.5 rounded-2xl shadow-md hover:-translate-y-0.5 transition duration-200 cursor-pointer text-center flex items-center justify-center gap-2 border border-transparent dark:border-white/10 animate-field"
        >
          <Sparkles className="w-5 h-5" />
          Engrave in the Journal
        </button>
      </form>
    </div>
  );
};
export default DreamForm;
