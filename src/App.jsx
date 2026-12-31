import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Mail,
  Music,
  Sparkles,
  VolumeX,
  X,
} from 'lucide-react';
import { STORY_CONFIG } from './storyConfig';
import { SceneManager } from './scene/SceneManager';
import { AudioEngine } from './scene/AudioEngine';

function getActiveChapterIndex(progress) {
  const { chapters } = STORY_CONFIG;
  for (let i = chapters.length - 1; i >= 0; i--) {
    if (progress >= chapters[i].scrollStart - 0.01) return i;
  }
  return 0;
}

export default function App() {
  const canvasRef = useRef(null);
  const managerRef = useRef(null);
  const audioRef = useRef(null);
  const progressBarRef = useRef(null);
  const autoStartedAudioRef = useRef(false);
  const chapterIdxRef = useRef(0);
  const isFinaleRef = useRef(false);
  const showHintRef = useRef(true);

  const [ready, setReady] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [isFinale, setIsFinale] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(true);
  const [audioOn, setAudioOn] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null); // { index, url }

  const chapters = STORY_CONFIG.chapters;
  const activeChapter = chapters[chapterIdx] || chapters[0];
  const photos = STORY_CONFIG.photos;

  // Initialize Three.js Scene + Peaceful Audio Engine
  useEffect(() => {
    const audio = new AudioEngine(STORY_CONFIG.musicUrl);
    audioRef.current = audio;

    const manager = new SceneManager(
      canvasRef.current,
      () => {
        setReady(true);
      },
      (photoIndex, resolvedUrl) => {
        setSelectedPhoto({ index: photoIndex, url: resolvedUrl });
      }
    );
    managerRef.current = manager;

    // Gentle autoplay attempt on first user gesture (required by browsers)
    const startOnFirstTap = async () => {
      if (autoStartedAudioRef.current) return;
      autoStartedAudioRef.current = true;
      await audio.start();
      setAudioOn(true);
    };
    window.addEventListener('pointerdown', startOnFirstTap, { once: true, passive: true });
    window.addEventListener('keydown', startOnFirstTap, { once: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', startOnFirstTap);
      window.removeEventListener('keydown', startOnFirstTap);
      manager.dispose();
      audio.dispose();
    };
  }, []);

  // Zero-lag scroll listener: updates GPU progress bar directly & ONLY re-renders on chapter boundary!
  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }
      if (managerRef.current) {
        managerRef.current.setTargetProgress(p);
      }

      const nextIdx = getActiveChapterIndex(p);
      if (nextIdx !== chapterIdxRef.current) {
        chapterIdxRef.current = nextIdx;
        setChapterIdx(nextIdx);
      }
      const nextFinale = p >= 0.895;
      if (nextFinale !== isFinaleRef.current) {
        isFinaleRef.current = nextFinale;
        setIsFinale(nextFinale);
      }
      const nextHint = p < 0.06;
      if (nextHint !== showHintRef.current) {
        showHintRef.current = nextHint;
        setShowScrollHint(nextHint);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToProgress = useCallback((p) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({
      top: Math.min(1, Math.max(0, p)) * maxScroll,
      behavior: 'smooth',
    });
  }, []);

  const handleToggleAudio = useCallback(async (e) => {
    e.stopPropagation();
    autoStartedAudioRef.current = true;
    if (!audioRef.current) return;
    const playing = await audioRef.current.toggle();
    setAudioOn(playing);
  }, []);

  const handlePrimaryAction = useCallback(() => {
    const ch = activeChapter;
    if (ch.id === 'finale') {
      setLetterOpen(true);
      managerRef.current?.triggerSceneAction('finale');
      return;
    }
    if (ch.id === 'gallery') {
      const url = managerRef.current?.getGalleryPhotoUrl(0) || photos[0].src;
      setSelectedPhoto({ index: 0, url });
      return;
    }
    if (ch.id === 'dance' || ch.id === 'ferris' || ch.id === 'heart') {
      managerRef.current?.triggerSceneAction(ch.id);
      if (ch.id === 'heart') {
        scrollToProgress(0.845);
      }
      return;
    }
    const next = chapters[Math.min(chapters.length - 1, chapterIdx + 1)];
    if (ch.id === 'pier') {
      managerRef.current?.triggerSceneAction('pier');
    }
    scrollToProgress(next.scrollStart + (next.scrollEnd - next.scrollStart) * 0.56);
  }, [activeChapter, chapterIdx, chapters, photos, scrollToProgress]);

  const stepPhoto = useCallback(
    (delta) => {
      setSelectedPhoto((prev) => {
        if (!prev) return null;
        const nextIdx = (prev.index + delta + photos.length) % photos.length;
        const url = managerRef.current?.getGalleryPhotoUrl(nextIdx) || photos[nextIdx].src;
        return { index: nextIdx, url };
      });
    },
    [photos]
  );

  // Keyboard navigation for Gallery Lightbox & Letter modal
  useEffect(() => {
    const onKey = (e) => {
      if (selectedPhoto) {
        if (e.key === 'Escape') setSelectedPhoto(null);
        if (e.key === 'ArrowRight') stepPhoto(1);
        if (e.key === 'ArrowLeft') stepPhoto(-1);
      } else if (letterOpen && e.key === 'Escape') {
        setLetterOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPhoto, letterOpen, stepPhoto]);

  const handleNextChapter = useCallback(() => {
    if (chapterIdx >= chapters.length - 1) {
      setLetterOpen(true);
      return;
    }
    const next = chapters[chapterIdx + 1];
    scrollToProgress(next.scrollStart + (next.scrollEnd - next.scrollStart) * 0.54);
  }, [chapterIdx, chapters, scrollToProgress]);

  return (
    <>
      {/* Fixed 3D WebGL Canvas */}
      <canvas ref={canvasRef} className="scene-canvas" />

      {/* Whisper-soft edge scrims */}
      <div className="vignette-top" />
      <div className="vignette-bottom" />

      {/* Scroll spacer driving the continuous 3D camera & couple walk */}
      <div className="scroll-track" aria-hidden="true" />

      {/* Loading screen */}
      <div className={`loader-overlay ${ready ? 'hidden' : ''}`}>
        <div className="loader-heart">♥</div>
        <div className="loader-title">For My Love</div>
        <div className="loader-sub">Preparing our 2027 island…</div>
      </div>

      {/* Minimal Top HUD */}
      <header className="hud-top">
        <button
          type="button"
          className="hud-pill"
          onClick={() => scrollToProgress(isFinale ? 0.0 : 0.99)}
          title={isFinale ? 'Replay from pier' : 'View the full island'}
        >
          <ArrowLeft size={14} />
          <span>{isFinale ? 'replay walk' : 'the island'}</span>
        </button>

        <button
          type="button"
          className={`hud-pill ${audioOn ? 'music-active' : ''}`}
          onClick={handleToggleAudio}
          aria-label={audioOn ? 'Mute music' : 'Play peaceful music'}
        >
          {audioOn ? <Music size={14} /> : <VolumeX size={14} />}
          <span>{audioOn ? 'Music On' : 'Play Music'}</span>
        </button>
      </header>

      {/* Right-side Chapter Jump Dots */}
      <nav className="chapter-nav" aria-label="Story chapters">
        {chapters.map((ch, idx) => (
          <button
            key={ch.id}
            type="button"
            className={`nav-dot-btn ${idx === chapterIdx ? 'active' : ''}`}
            onClick={() => {
              const mid =
                ch.id === 'pier'
                  ? 0.02
                  : ch.id === 'ferris'
                  ? 0.695
                  : ch.id === 'gallery'
                  ? 0.245
                  : ch.id === 'heart'
                  ? 0.845
                  : ch.id === 'finale'
                  ? 0.99
                  : ch.scrollStart + (ch.scrollEnd - ch.scrollStart) * 0.58;
              scrollToProgress(mid);
            }}
            aria-label={`Jump to ${ch.label}`}
          >
            <span className="nav-dot-label">{ch.shortLabel}</span>
            <span className="nav-dot" />
          </button>
        ))}
      </nav>

      {/* Feather-light Translucent Top Story Caption (never hides the characters or 3D scene!) */}
      <section className={`story-top ${isFinale ? 'fade-out' : ''}`} aria-live="polite">
        <div className="story-eyebrow">{activeChapter.eyebrow}</div>
        <h1 className="story-title">{activeChapter.title}</h1>
        <p className="story-message">{activeChapter.message}</p>
      </section>

      {/* Grand Finale Night Sky Typography */}
      <div className={`finale-hero ${isFinale ? 'visible' : ''}`}>
        <div className="finale-kicker">HAPPY</div>
        <div className="finale-year">NEW YEAR {STORY_CONFIG.year}</div>
        <div className="finale-name">{STORY_CONFIG.girlName} ♥</div>
        <p className="finale-note">{chapters[chapters.length - 1].message}</p>
      </div>

      {/* Super Clean Compact Bottom Action Pill */}
      <div className="action-dock">
        <div className="action-row">
          <button type="button" className="action-btn" onClick={handlePrimaryAction}>
            {activeChapter.id === 'heart' ? (
              <Heart size={15} fill="currentColor" />
            ) : activeChapter.id === 'finale' ? (
              <Mail size={15} />
            ) : (
              <Sparkles size={15} />
            )}
            <span>{activeChapter.actionLabel}</span>
          </button>

          {activeChapter.id !== 'finale' && activeChapter.id !== 'pier' && (
            <button type="button" className="next-btn" onClick={handleNextChapter}>
              <span>Next</span>
              <ChevronDown size={14} />
            </button>
          )}
        </div>

        {showScrollHint && (
          <div className="scroll-hint">
            <ChevronDown size={13} />
            <span>Scroll gently · Tap anywhere for music</span>
          </div>
        )}

        {activeChapter.id === 'gallery' && (
          <div className="gallery-tip">Tap any framed photo to open</div>
        )}
      </div>

      {/* GPU-composited progress bar */}
      <div ref={progressBarRef} className="progress-bar" />

      {/* Themed "Our Gallery" Framed Photo Lightbox */}
      {selectedPhoto && photos[selectedPhoto.index] && (
        <div
          className="gallery-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photo viewer"
          onClick={() => setSelectedPhoto(null)}
        >
          <div className="gallery-stage" onClick={(e) => e.stopPropagation()}>
            <div className="gallery-spotlight" />

            <div className="gallery-frame-outer">
              <button
                type="button"
                className="gallery-close-btn"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Close photo"
              >
                <X size={18} />
              </button>

              <div className="gallery-mat">
                <div className="gallery-image-wrap">
                  <img
                    src={selectedPhoto.url}
                    alt={photos[selectedPhoto.index].title}
                  />
                </div>
              </div>
            </div>

            <div className="gallery-caption">
              <div className="gallery-meta">
                Memory 0{selectedPhoto.index + 1} / 0{photos.length}
              </div>
              <div className="gallery-title">{photos[selectedPhoto.index].title}</div>
              <div className="gallery-subtitle">{photos[selectedPhoto.index].subtitle}</div>
            </div>

            <div className="gallery-controls">
              <button
                type="button"
                className="gallery-nav-btn"
                onClick={() => stepPhoto(-1)}
                aria-label="Previous photo"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="gallery-nav-btn"
                onClick={() => stepPhoto(1)}
                aria-label="Next photo"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sincere New Year Letter Modal */}
      {letterOpen && (
        <div
          className="letter-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="New Year Letter"
          onClick={() => setLetterOpen(false)}
        >
          <div className="letter-sheet" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="letter-close"
              onClick={() => setLetterOpen(false)}
              aria-label="Close letter"
            >
              <X size={18} />
            </button>
            <div className="letter-salutation">{STORY_CONFIG.letter.salutation}</div>
            {STORY_CONFIG.letter.paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
            <div className="letter-closing">{STORY_CONFIG.letter.closing}</div>
            <div className="letter-signature">{STORY_CONFIG.letter.signature}</div>
          </div>
        </div>
      )}
    </>
  );
}
