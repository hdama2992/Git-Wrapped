"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import { GitWrappedData } from "@/lib/types";
import { startAmbient, stopAmbient, playTransition, playReveal, getIsPlaying, setMusicMood, type MusicMood } from "@/lib/audio";
import StoryIntro from "@/components/story/StoryIntro";
import StoryStats from "@/components/story/StoryStats";
import StoryHeatmap from "@/components/story/StoryHeatmap";
import StoryLanguages from "@/components/story/StoryLanguages";
import StoryClock from "@/components/story/StoryClock";
import StoryVibes from "@/components/story/StoryVibes";
import StoryArchetypeGuess from "@/components/story/StoryArchetypeGuess";
import StoryArchetype from "@/components/story/StoryArchetype";
import StoryShare from "@/components/story/StoryShare";

const SLIDE_VARIANTS = {
  enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0, scale: 0.9 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0, scale: 0.9 }),
};

const SWIPE_THRESHOLD = 50;

const SLIDE_MOODS: MusicMood[] = [
  "intro", "stats", "heatmap", "languages", "clock", "vibes", "guess", "reveal", "share",
];

export default function WrappedPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<GitWrappedData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [slide, setSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [soundOn, setSoundOn] = useState(false);
  const [guessedArchetype, setGuessedArchetype] = useState<string | null>(null);
  const shareRef = useRef<HTMLDivElement>(null);
  const totalSlides = 9; // added archetype guess slide

  useEffect(() => {
    if (status === "unauthenticated") { router.push("/"); return; }
    if (status === "authenticated") {
      fetch("/api/analyze")
        .then((res) => { if (!res.ok) throw new Error("Failed to analyze"); return res.json(); })
        .then(setData)
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [status, router]);

  useEffect(() => { return () => { stopAmbient(); }; }, []);

  // Update music mood when slide changes
  useEffect(() => {
    setMusicMood(SLIDE_MOODS[slide] || "intro");
  }, [slide]);

  const toggleSound = useCallback(() => {
    if (getIsPlaying()) { stopAmbient(); setSoundOn(false); }
    else { startAmbient(); setSoundOn(true); }
  }, []);

  const goNext = useCallback(() => {
    if (slide >= totalSlides - 1) return;
    setDirection(1);
    setSlide((s) => s + 1);
    playTransition();
    if (slide + 1 === 7) setTimeout(playReveal, 400); // archetype reveal (shifted by 1)
  }, [slide]);

  const goPrev = useCallback(() => {
    if (slide <= 0) return;
    setDirection(-1);
    setSlide((s) => s - 1);
    playTransition();
  }, [slide]);

  // Swipe gesture handler
  const handleDragEnd = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const { offset, velocity } = info;
    const swipedLeft = offset.x < -SWIPE_THRESHOLD || velocity.x < -500;
    const swipedRight = offset.x > SWIPE_THRESHOLD || velocity.x > 500;
    if (swipedLeft) goNext();
    else if (swipedRight) goPrev();
  }, [goNext, goPrev]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); goNext(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goPrev(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goNext, goPrev]);

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-10 h-10 border-3 border-[#f97316] border-t-transparent rounded-full" />
        <motion.p
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-[#8a889a] font-mono text-sm"
        >
          Crunching your commits...
        </motion.p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-[#ef4444] font-mono">Error: {error}</p>
        <div className="flex gap-4">
          <button onClick={() => router.push("/")} className="text-[#f97316] underline font-mono text-sm cursor-pointer">Go back</button>
          <button onClick={() => signOut({ callbackUrl: "/" })} className="text-[#8a889a] underline font-mono text-sm cursor-pointer">Sign out &amp; retry</button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  // Slides that handle their own interaction (don't advance on tap)
  const interactiveSlides = new Set([2, 3, 4, 6, 8]); // heatmap, languages, clock, archetype guess, share
  const isInteractive = interactiveSlides.has(slide);

  const slides = [
    <StoryIntro key="intro" data={data} />,
    <StoryStats key="stats" data={data} />,
    <StoryHeatmap key="heatmap" data={data} />,
    <StoryLanguages key="languages" data={data} />,
    <StoryClock key="clock" data={data} />,
    <StoryVibes key="vibes" data={data} />,
    <StoryArchetypeGuess key="guess" data={data} onGuess={(name) => { setGuessedArchetype(name); goNext(); }} />,
    <StoryArchetype key="archetype" data={data} guessedArchetype={guessedArchetype} />,
    <StoryShare key="share" data={data} shareRef={shareRef} />,
  ];

  return (
    <div
      className="h-screen w-screen overflow-hidden relative bg-[#0a0a0f] select-none touch-none"
      onClick={isInteractive ? undefined : goNext}
    >
      {/* Progress bar */}
      <div className="absolute top-0 left-0 right-0 z-50 flex gap-1 p-3">
        {Array.from({ length: totalSlides }).map((_, i) => (
          <div key={i} className="flex-1 h-1 rounded-full overflow-hidden bg-white/10">
            <motion.div
              className="h-full bg-[#f97316] rounded-full"
              initial={false}
              animate={{ width: i < slide ? "100%" : i === slide ? "100%" : "0%" }}
              transition={{ duration: i === slide ? 5 : 0.3 }}
            />
          </div>
        ))}
      </div>

      {/* Top-right controls */}
      <div className="absolute top-5 right-4 z-50 flex items-center gap-2">
        <button
          onClick={(e) => { e.stopPropagation(); toggleSound(); }}
          className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all cursor-pointer text-sm"
        >
          {soundOn ? "🔊" : "🔇"}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); stopAmbient(); signOut({ callbackUrl: "/" }); }}
          className="h-9 flex items-center gap-1.5 bg-white/10 hover:bg-[#ef4444]/20 text-white/70 hover:text-[#ef4444] transition-all cursor-pointer font-mono text-xs rounded-lg px-3"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3-3l3-3m0 0l-3-3m3 3H9" />
          </svg>
          Sign Out
        </button>
      </div>

      {/* Navigation arrows */}
      <button onClick={(e) => { e.stopPropagation(); goPrev(); }}
        className={`absolute left-4 top-1/2 -translate-y-1/2 z-50 text-white/20 hover:text-white/60 text-3xl transition-colors cursor-pointer ${slide === 0 ? "invisible" : ""}`}>
        ‹
      </button>
      <button onClick={(e) => { e.stopPropagation(); goNext(); }}
        className={`absolute right-4 top-1/2 -translate-y-1/2 z-50 text-white/20 hover:text-white/60 text-3xl transition-colors cursor-pointer ${slide === totalSlides - 1 ? "invisible" : ""}`}>
        ›
      </button>

      {/* Tap/swipe hint */}
      {slide === 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.5, 0] }}
          transition={{ repeat: Infinity, duration: 3, delay: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 text-white/30 text-xs font-mono"
        >
          swipe or tap to continue →
        </motion.p>
      )}

      {/* Slide content with swipe support */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={slide}
          custom={direction}
          variants={SLIDE_VARIANTS}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={handleDragEnd}
          className="h-full w-full"
        >
          {slides[slide]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
