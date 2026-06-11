import React, { useState, useEffect, useRef } from "react";
import type { DreamEntry, MoodType } from "../types";
import {
  Search,
  SlidersHorizontal,
  Trash2,
  Calendar,
  Compass,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from "lucide-react";
import { gsap } from "gsap";

interface DreamTimelineProps {
  dreams: DreamEntry[];
  onDelete: (id: string) => void;
  onSelectForOracle: (dream: DreamEntry) => void;
}

const MOOD_EMOJIS: Record<MoodType, string> = {
  peaceful: "🌌",
  happy: "🌟",
  neutral: "☁️",
  chaotic: "🌪️",
  anxious: "😰",
};

interface DreamDrawerProps {
  dream: DreamEntry;
  isExpanded: boolean;
}

const DreamDrawer: React.FC<DreamDrawerProps> = ({ dream, isExpanded }) => {
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (drawerRef.current) {
      if (isExpanded) {
        gsap.killTweensOf(drawerRef.current);
        // Measure auto height by setting display/opacity temporarily
        gsap.set(drawerRef.current, { height: "auto", opacity: 1 });
        const targetHeight = drawerRef.current.scrollHeight;
        // Start animation from 0
        gsap.set(drawerRef.current, { height: 0, opacity: 0 });
        gsap.to(drawerRef.current, {
          height: targetHeight,
          opacity: 1,
          duration: 0.35,
          ease: "power2.out",
          clearProps: "height",
        });
      } else {
        gsap.killTweensOf(drawerRef.current);
        gsap.to(drawerRef.current, {
          height: 0,
          opacity: 0,
          duration: 0.25,
          ease: "power2.in",
        });
      }
    }
  }, [isExpanded]);

  return (
    <div
      ref={drawerRef}
      style={{ height: 0, opacity: 0, overflow: "hidden" }}
      className="w-full"
    >
      <div className="bg-theme-surface border border-theme-surface rounded-2xl p-4 mt-2">
        <p className="text-sm text-theme-secondary leading-relaxed italic whitespace-pre-line">
          "{dream.description}"
        </p>

        {/* Lucidity level rating detail */}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-theme-surface text-xs text-theme-muted">
          <span className="font-semibold">Lucidity Level:</span>
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((lvl) => (
              <span
                key={lvl}
                className={`w-2 h-2 rounded-full ${
                  lvl <= dream.lucidity
                    ? "bg-amber-400 dark:bg-amber-500 shadow-sm"
                    : "bg-slate-200 dark:bg-slate-800"
                }`}
              />
            ))}
          </div>
          <span className="font-bold text-theme-secondary">
            ({dream.lucidity}/5)
          </span>
        </div>
      </div>
    </div>
  );
};

export const DreamTimeline: React.FC<DreamTimelineProps> = ({
  dreams,
  onDelete,
  onSelectForOracle,
}) => {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterMood, setFilterMood] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "date-desc" | "date-asc" | "lucidity-desc" | "lucidity-asc"
  >("date-desc");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);

  // Trigger GSAP stagger animation on feed change/filter change
  useEffect(() => {
    if (listRef.current) {
      const cards = listRef.current.querySelectorAll(".dream-card");
      gsap.killTweensOf(cards);
      gsap.fromTo(
        cards,
        { opacity: 0, y: 15 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: "power2.out",
          overwrite: "auto",
        },
      );
    }
  }, [search, filterType, filterMood, sortBy, dreams]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Filter & Sort Logic
  const filteredDreams = dreams
    .filter((dream) => {
      const matchesSearch =
        dream.title.toLowerCase().includes(search.toLowerCase()) ||
        dream.description.toLowerCase().includes(search.toLowerCase()) ||
        dream.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));

      const matchesType = filterType === "all" || dream.type === filterType;
      const matchesMood = filterMood === "all" || dream.mood === filterMood;

      return matchesSearch && matchesType && matchesMood;
    })
    .sort((a, b) => {
      if (sortBy === "date-desc")
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === "date-asc")
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === "lucidity-desc") return b.lucidity - a.lucidity;
      if (sortBy === "lucidity-asc") return a.lucidity - b.lucidity;
      return 0;
    });

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Control Panel: Filters, Search, Sort */}
      <div className="bg-liquid-glass shadow-liquid border border-theme-surface rounded-3xl p-5 md:p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          {/* Search bar */}
          <div className="md:col-span-2 relative">
            <Search className="absolute left-4 top-3.5 w-4.5 h-4.5 text-theme-icon-muted" />
            <input
              type="text"
              placeholder="Search title, description, or tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-theme-input border border-theme-input focus:border-dream-blue/50 focus:bg-theme-surface-hover rounded-2xl pl-11 pr-4 py-3 text-sm text-theme-primary placeholder-theme outline-none transition duration-200 shadow-sm"
            />
          </div>

          {/* Type Filter */}
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full bg-theme-input border border-theme-input focus:border-dream-blue/50 focus:bg-theme-surface-hover rounded-2xl px-4 py-3 text-sm text-theme-secondary outline-none cursor-pointer transition duration-200 shadow-sm dream-select"
            >
              <option
                value="all"
                className="bg-theme-page-bg text-theme-primary"
              >
                All Dream Types
              </option>
              <option
                value="normal"
                className="bg-theme-page-bg text-theme-primary"
              >
                Normal
              </option>
              <option
                value="lucid"
                className="bg-theme-page-bg text-theme-primary"
              >
                Lucid
              </option>
              <option
                value="nightmare"
                className="bg-theme-page-bg text-theme-primary"
              >
                Nightmare
              </option>
              <option
                value="recurring"
                className="bg-theme-page-bg text-theme-primary"
              >
                Recurring
              </option>
            </select>
          </div>

          {/* Mood Filter */}
          <div className="relative">
            <select
              value={filterMood}
              onChange={(e) => setFilterMood(e.target.value)}
              className="w-full bg-theme-input border border-theme-input focus:border-dream-blue/50 focus:bg-theme-surface-hover rounded-2xl px-4 py-3 text-sm text-theme-secondary outline-none cursor-pointer transition duration-200 shadow-sm dream-select"
            >
              <option
                value="all"
                className="bg-theme-page-bg text-theme-primary"
              >
                All Moods
              </option>
              <option
                value="peaceful"
                className="bg-theme-page-bg text-theme-primary"
              >
                🌌 Peaceful
              </option>
              <option
                value="happy"
                className="bg-theme-page-bg text-theme-primary"
              >
                🌟 Happy
              </option>
              <option
                value="neutral"
                className="bg-theme-page-bg text-theme-primary"
              >
                ☁️ Neutral
              </option>
              <option
                value="chaotic"
                className="bg-theme-page-bg text-theme-primary"
              >
                🌪️ Chaotic
              </option>
              <option
                value="anxious"
                className="bg-theme-page-bg text-theme-primary"
              >
                😰 Anxious
              </option>
            </select>
          </div>
        </div>

        {/* Sort controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-theme-surface">
          <div className="flex items-center gap-2 text-xs font-semibold text-theme-muted">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>
              Showing {filteredDreams.length} of {dreams.length} dream records
            </span>
          </div>

          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() =>
                setSortBy(sortBy === "date-desc" ? "date-asc" : "date-desc")
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition duration-200 cursor-pointer shadow-sm ${
                sortBy.startsWith("date")
                  ? "bg-dream-blue dark:bg-indigo-900/60 text-white border-dream-blue dark:border-indigo-500/20"
                  : "bg-theme-surface border-theme-surface text-theme-secondary hover:border-theme-surface-strong"
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Date {sortBy === "date-desc" ? "Newest" : "Oldest"}
              <ArrowUpDown className="w-3 h-3 opacity-60" />
            </button>

            <button
              onClick={() =>
                setSortBy(
                  sortBy === "lucidity-desc" ? "lucidity-asc" : "lucidity-desc",
                )
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition duration-200 cursor-pointer shadow-sm ${
                sortBy.startsWith("lucidity")
                  ? "bg-dream-blue dark:bg-indigo-900/60 text-white border-dream-blue dark:border-indigo-500/20"
                  : "bg-theme-surface border-theme-surface text-theme-secondary hover:border-theme-surface-strong"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Lucidity {sortBy === "lucidity-desc" ? "Highest" : "Lowest"}
              <ArrowUpDown className="w-3 h-3 opacity-60" />
            </button>
          </div>
        </div>
      </div>

      {/* Timeline Stream */}
      {filteredDreams.length === 0 ? (
        <div className="bg-theme-surface border border-theme-surface rounded-3xl p-12 text-center shadow-inner">
          <AlertCircle className="w-12 h-12 text-theme-icon-muted mx-auto mb-4" />
          <h3 className="text-xl font-serif font-black text-theme-secondary mb-2">
            No Memories Found
          </h3>
          <p className="text-sm text-theme-muted max-w-md mx-auto">
            Try adjusting your search criteria or filter controls to locate
            different dream timelines.
          </p>
        </div>
      ) : (
        <div ref={listRef} className="relative pl-6 md:pl-8 space-y-6">
          {/* Vertical axis line */}
          <div className="absolute left-[13px] md:left-[17px] top-4 bottom-4 w-[2px] bg-slate-200 dark:bg-white/10 rounded-full" />

          {filteredDreams.map((dream) => {
            const isExpanded = expandedId === dream.id;

            return (
              <div
                key={dream.id}
                className="dream-card relative bg-liquid-glass hover:bg-theme-surface-hover shadow-liquid hover:shadow-liquid-hover border border-theme-surface rounded-2xl transition duration-300"
              >
                {/* Node marker */}
                <div className="absolute -left-[27px] md:-left-[31px] top-6 w-3.5 h-3.5 rounded-full bg-white dark:bg-slate-900 border-[3px] border-dream-indigo dark:border-indigo-400 z-10 shadow-sm" />

                {/* Card Content */}
                <div className="p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-theme-muted bg-theme-surface border border-slate-200 dark:border-white/10 px-2.5 py-1 rounded-xl shadow-sm">
                        {dream.date}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-xl font-extrabold capitalize border ${
                          dream.type === "lucid"
                            ? "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/30"
                            : dream.type === "nightmare"
                              ? "bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900/30"
                              : dream.type === "recurring"
                                ? "bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900/30"
                                : "bg-slate-50 dark:bg-slate-950/20 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/5"
                        }`}
                      >
                        {dream.type}
                      </span>
                      <span className="text-sm" title={`Mood: ${dream.mood}`}>
                        {MOOD_EMOJIS[dream.mood]}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-auto">
                      <button
                        onClick={() => onSelectForOracle(dream)}
                        className="p-1.5 rounded-lg text-theme-icon-muted hover:text-dream-indigo dark:hover:text-white hover:bg-theme-surface-hover transition cursor-pointer"
                        title="Consult the Oracle with this dream"
                      >
                        <Compass className="w-4.5 h-4.5" />
                      </button>
                      <button
                        onClick={() => onDelete(dream.id)}
                        className="p-1.5 rounded-lg text-theme-icon-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-theme-surface-hover transition cursor-pointer"
                        title="Delete memory record"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <button
                      onClick={() => toggleExpand(dream.id)}
                      className="w-full flex items-center justify-between text-left group cursor-pointer"
                    >
                      <h3 className="text-lg font-serif font-black text-theme-secondary group-hover:text-dream-indigo dark:group-hover:text-indigo-300 transition duration-150">
                        {dream.title}
                      </h3>
                      <div className="text-theme-icon-muted p-1 group-hover:text-theme-secondary">
                        {isExpanded ? (
                          <ChevronUp className="w-4.5 h-4.5" />
                        ) : (
                          <ChevronDown className="w-4.5 h-4.5" />
                        )}
                      </div>
                    </button>
                  </div>

                  {/* Subconscious description drawer with GSAP animation */}
                  <DreamDrawer dream={dream} isExpanded={isExpanded} />

                  {/* Tags */}
                  {dream.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {dream.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs bg-indigo-50/20 dark:bg-indigo-950/20 border border-indigo-200/30 dark:border-indigo-500/10 text-dream-indigo dark:text-indigo-300 px-2 py-0.5 rounded-lg"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default DreamTimeline;
