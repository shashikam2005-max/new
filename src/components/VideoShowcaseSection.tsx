import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Sparkles,
  Upload,
  Film,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  Scan,
  CreditCard,
  Smile
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import styleCueVideo from '../../Stylecue_video.mp4';

interface VideoShowcaseSectionProps {
  onStartQuiz: () => void;
}

// Storyboard chapters derived directly from the StyleCue commercial video
interface VideoChapter {
  id: number;
  timeStart: number; // in seconds
  timeEnd: number;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  kioskTag: string;
  screenshot: string;
}

const VIDEO_CHAPTERS: VideoChapter[] = [
  {
    id: 1,
    timeStart: 0,
    timeEnd: 4,
    title: 'The Fitting Room Struggle',
    subtitle: 'Overwhelmed by ill-fitting clothes',
    description: 'Shopping for clothes often means endless searching, inconsistent sizing, and trying on garments that simply do not fit or flatter your style.',
    icon: <ShoppingBag className="w-4 h-4" />,
    kioskTag: 'Traditional Shopping Friction',
    screenshot: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 2,
    timeStart: 4,
    timeEnd: 8,
    title: 'Meet the StyleCue Smart Kiosk',
    subtitle: 'Instant in-store AI styling mirror',
    description: 'The shopper approaches the StyleCue smart mirror kiosk, which scans preferences, size requirements, and color tones in seconds.',
    icon: <Scan className="w-4 h-4" />,
    kioskTag: 'StyleCue In-Store Smart Mirror',
    screenshot: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 3,
    timeStart: 8,
    timeEnd: 11,
    title: 'Personalized Outfit Curation',
    subtitle: 'Tailored matches on screen',
    description: 'StyleCue presents a customized outfit board featuring a radiant violet silk blouse, tailored trousers, outerwear, and accessories ready in stock.',
    icon: <Sparkles className="w-4 h-4" />,
    kioskTag: '99% Fit & Sizing Match',
    screenshot: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 4,
    timeStart: 11,
    timeEnd: 14,
    title: 'Flawless Fitting Room Reveal',
    subtitle: 'Confidence and pure joy',
    description: 'In the fitting room mirror, the shopper tries on the recommended violet silk blouse and charcoal trousers — smiling with complete confidence.',
    icon: <Smile className="w-4 h-4" />,
    kioskTag: 'Perfect Fit Guaranteed',
    screenshot: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 5,
    timeStart: 14,
    timeEnd: 16,
    title: 'One-Tap Contactless Checkout',
    subtitle: 'Fast and effortless payment',
    description: 'A quick contactless phone tap at the StyleCue terminal finalizes the order in under two seconds with automated digital receipts.',
    icon: <CreditCard className="w-4 h-4" />,
    kioskTag: 'Instant Express Pay',
    screenshot: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 6,
    timeStart: 16,
    timeEnd: 18,
    title: 'Walking Out in Style',
    subtitle: 'A revitalized shopping experience',
    description: 'Leaving the StyleCue store happy, confident, and perfectly outfitted for work and evening plans.',
    icon: <CheckCircle2 className="w-4 h-4" />,
    kioskTag: 'StyleCue Flagship Store',
    screenshot: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80'
  }
];

export const VideoShowcaseSection: React.FC<VideoShowcaseSectionProps> = ({ onStartQuiz }) => {
  const { themeConfig } = useTheme();
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(18);
  const [isMuted, setIsMuted] = useState(false);
  const [customVideoSrc, setCustomVideoSrc] = useState<string | null>(styleCueVideo);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState<'video' | 'storyboard'>('video');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Auto-progress animation for the simulated / interactive storyboard when not playing native video
  useEffect(() => {
    let interval: any = null;
    if (isPlaying && !customVideoSrc) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            return 0; // Loop seamlessly
          }
          return Number((prev + 0.1).toFixed(1));
        });
      }, 100);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, duration, customVideoSrc]);

  // Sync custom video player state
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (videoRef.current.duration) {
        setDuration(videoRef.current.duration);
      }
    }
  };

  const togglePlay = () => {
    if (customVideoSrc && videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoRef.current && customVideoSrc) {
      videoRef.current.currentTime = time;
    }
  };

  const handleChapterClick = (timeStart: number) => {
    setCurrentTime(timeStart);
    if (videoRef.current && customVideoSrc) {
      videoRef.current.currentTime = timeStart;
      videoRef.current.play();
    }
    setIsPlaying(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCustomVideoSrc(url);
      setIsPlaying(true);
      setCurrentTime(0);
    }
  };

  const handleFullscreenToggle = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Find active chapter based on current time
  const currentChapter =
    VIDEO_CHAPTERS.find((ch) => currentTime >= ch.timeStart && currentTime < ch.timeEnd) ||
    VIDEO_CHAPTERS[VIDEO_CHAPTERS.length - 1];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <section
      id="video-demo"
      className="px-4 sm:px-8 md:px-16 w-full max-w-[1440px] mx-auto py-16 md:py-24 relative"
    >
      {/* Header Info */}
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border text-xs font-mono font-bold uppercase tracking-wider">
          <Film className="w-3.5 h-3.5" style={{ color: themeConfig.primaryAccent }} />
          StyleCue Commercial & Demo Video
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
          Watch <span style={{ color: themeConfig.primaryAccent }}>StyleCue</span> in Action
        </h2>

        <p className="text-base sm:text-lg opacity-80 leading-relaxed font-normal">
          See how StyleCue turns chaotic clothing racks and fitting room frustration into an effortless, personalized styling experience in under 60 seconds.
        </p>

        {/* View mode toggle */}
        <div className="inline-flex p-1 rounded-2xl glass-panel border border-white/10 mt-2">
          <button
            onClick={() => setActiveTab('video')}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'video'
                ? 'text-slate-900 font-bold shadow-md'
                : 'opacity-70 hover:opacity-100'
            }`}
            style={{
              backgroundColor: activeTab === 'video' ? themeConfig.primaryAccent : 'transparent'
            }}
          >
            Interactive Video Player
          </button>
          <button
            onClick={() => setActiveTab('storyboard')}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'storyboard'
                ? 'text-slate-900 font-bold shadow-md'
                : 'opacity-70 hover:opacity-100'
            }`}
            style={{
              backgroundColor: activeTab === 'storyboard' ? themeConfig.primaryAccent : 'transparent'
            }}
          >
            Scene-by-Scene Storyboard
          </button>
        </div>
      </div>

      {/* Main Video Presentation Player */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left / Center: High-End Video Cinema Screen */}
        <div className="lg:col-span-8 space-y-4">
          <div
            ref={containerRef}
            className="relative rounded-3xl overflow-hidden glass-panel-elevated border border-white/15 shadow-2xl aspect-video group bg-black flex flex-col justify-between"
          >
            {/* Native Video Element if uploaded or default source */}
            {customVideoSrc ? (
              <video
                ref={videoRef}
                src={customVideoSrc}
                className="w-full h-full object-cover"
                onTimeUpdate={handleTimeUpdate}
                onEnded={() => setIsPlaying(false)}
                autoPlay
                playsInline
                muted={isMuted}
              />
            ) : (
              /* High-fidelity interactive animated video showcase representation */
              <div className="absolute inset-0 overflow-hidden">
                {/* Visual Scene Backdrop */}
                <img
                  src={currentChapter.screenshot}
                  alt={currentChapter.title}
                  className="w-full h-full object-cover filter brightness-[0.75] contrast-[1.05] transition-all duration-700 scale-100 group-hover:scale-105"
                />

                {/* Animated Scanner Overlays to emulate the kiosk scene */}
                {currentChapter.id === 2 && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div
                      className="w-4/5 h-1/2 border-2 border-dashed rounded-3xl animate-pulse flex flex-col items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
                      style={{ borderColor: themeConfig.primaryAccent }}
                    >
                      <Scan className="w-12 h-12 mb-2 animate-spin" style={{ color: themeConfig.primaryAccent }} />
                      <span className="font-mono text-xs uppercase tracking-widest text-white font-bold">
                        StyleCue In-Store Scanner Active
                      </span>
                      <span className="font-mono text-[11px] opacity-80">Scanning Sizing & Color Harmonies...</span>
                    </div>
                  </div>
                )}

                {/* Animated Match overlay for scene 3 */}
                {currentChapter.id === 3 && (
                  <div className="absolute top-6 right-6 p-4 rounded-2xl glass-panel-elevated border border-white/20 shadow-2xl max-w-xs animate-in slide-in-from-right-4 duration-500">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold" style={{ color: themeConfig.primaryAccent }}>
                      <Sparkles className="w-3.5 h-3.5" /> Jada Style Profile
                    </div>
                    <div className="text-sm font-bold text-white mt-1">Violet Silk Blouse + Charcoal Pants</div>
                    <div className="text-[11px] text-emerald-400 font-mono mt-0.5">100% In-Stock in Store Fitting Room</div>
                  </div>
                )}

                {/* Top Overlay Badge */}
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                  <div className="px-3 py-1 rounded-full glass-panel border border-white/20 text-[11px] font-mono font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <span>StyleCue Commercial</span>
                  </div>
                  <div
                    className="px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider text-slate-950"
                    style={{ backgroundColor: themeConfig.primaryAccent }}
                  >
                    {currentChapter.kioskTag}
                  </div>
                </div>

                {/* Center Big Play Button Overlay on Hover/Pause */}
                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-xs z-20">
                    <button
                      onClick={togglePlay}
                      className="w-20 h-20 rounded-full flex items-center justify-center text-slate-900 shadow-2xl transition-transform transform hover:scale-110 active:scale-95 cursor-pointer"
                      style={{ backgroundColor: themeConfig.primaryAccent }}
                    >
                      <Play className="w-8 h-8 fill-current ml-1" />
                    </button>
                  </div>
                )}

                {/* Subtitle / Caption Banner */}
                <div className="absolute bottom-16 left-6 right-6 z-10 p-4 rounded-2xl bg-black/75 backdrop-blur-md border border-white/10 text-white">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold" style={{ color: themeConfig.primaryAccent }}>
                    {currentChapter.icon}
                    <span>SCENE {currentChapter.id}: {currentChapter.title}</span>
                  </div>
                  <p className="text-xs sm:text-sm opacity-90 mt-1 leading-snug">
                    "{currentChapter.description}"
                  </p>
                </div>
              </div>
            )}

            {/* Bottom Controls Bar */}
            <div className="relative z-20 p-4 bg-gradient-to-t from-black/95 via-black/80 to-transparent border-t border-white/10 space-y-2 mt-auto">
              {/* Progress Slider */}
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={0.1}
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
                  style={{
                    accentColor: themeConfig.primaryAccent
                  }}
                />
              </div>

              {/* Controls and Timestamps */}
              <div className="flex items-center justify-between text-xs text-white pt-1 font-mono">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlay}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                    title={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  </button>

                  <button
                    onClick={() => {
                      setCurrentTime(0);
                      if (videoRef.current) videoRef.current.currentTime = 0;
                    }}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                    title="Restart"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  <span className="opacity-80">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Upload video button */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="video/mp4,video/webm,video/ogg,video/quicktime"
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl glass-panel border border-white/15 text-[11px] hover:bg-white/15 transition-all flex items-center gap-1.5 cursor-pointer"
                    title="Load MP4 video file directly into this player"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Replace with MP4 file</span>
                  </button>

                  <button
                    onClick={handleFullscreenToggle}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                    title="Fullscreen"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick chapter scrubber bar */}
          <div className="grid grid-cols-6 gap-1.5 pt-1">
            {VIDEO_CHAPTERS.map((ch) => {
              const isCurrent = currentTime >= ch.timeStart && currentTime < ch.timeEnd;
              return (
                <button
                  key={ch.id}
                  onClick={() => handleChapterClick(ch.timeStart)}
                  className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                    isCurrent
                      ? 'glass-panel-elevated shadow-lg border-opacity-100'
                      : 'glass-panel opacity-60 hover:opacity-100 border-white/5'
                  }`}
                  style={{
                    borderColor: isCurrent ? themeConfig.primaryAccent : undefined
                  }}
                >
                  <div className="flex items-center gap-1 text-[10px] font-mono font-bold" style={{ color: isCurrent ? themeConfig.primaryAccent : undefined }}>
                    <span>0{ch.id}</span>
                  </div>
                  <div className="text-[11px] font-bold truncate mt-0.5">{ch.title}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Narrative Breakdown & Interactive Story Highlights */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-3xl glass-panel-elevated border border-white/15 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="text-xs font-mono font-bold uppercase tracking-wider opacity-75">
                Video Story Highlights
              </div>
              <span
                className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${themeConfig.primaryAccent}20`, color: themeConfig.primaryAccent }}
              >
                Chapter {currentChapter.id} of 6
              </span>
            </div>

            <div className="space-y-3">
              <h3 className="text-xl font-bold tracking-tight">
                {currentChapter.title}
              </h3>
              <p className="text-xs sm:text-sm opacity-80 leading-relaxed font-normal">
                {currentChapter.description}
              </p>
            </div>

            {/* Key Innovation Points */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="flex items-start gap-2 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="opacity-90">Instant outfit coordination from in-stock boutique inventories</span>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="opacity-90">Eliminates sizing guesswork across top global clothing brands</span>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="opacity-90">Seamless transition from AI mirror to fitting room & checkout</span>
              </div>
            </div>

            {/* CTA to try quiz */}
            <div className="pt-2">
              <button
                onClick={onStartQuiz}
                className="w-full text-slate-900 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-xl hover:opacity-90 active:scale-95 cursor-pointer"
                style={{ backgroundColor: themeConfig.primaryAccent }}
              >
                <Sparkles className="w-4 h-4" />
                <span>Experience StyleCue Free</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Customer Quote from the Video */}
          <div className="p-5 rounded-3xl glass-panel border border-white/10 space-y-2">
            <div className="text-xs font-mono font-bold" style={{ color: themeConfig.secondaryAccent }}>
              "From confused in the aisles to radiant in the fitting room."
            </div>
            <p className="text-[12px] opacity-70 leading-relaxed">
              StyleCue replaces the frustration of browsing dozens of racks with immediate, size-accurate recommendations that fit your body and your lifestyle.
            </p>
          </div>
        </div>
      </div>

      {/* Storyboard View (when toggled) */}
      {activeTab === 'storyboard' && (
        <div className="mt-12 space-y-6 animate-in fade-in duration-300">
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-bold">The StyleCue Journey (Storyboard)</h3>
            <p className="text-xs opacity-75">Click on any frame to jump the video directly to that key moment.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {VIDEO_CHAPTERS.map((ch) => (
              <div
                key={ch.id}
                onClick={() => {
                  handleChapterClick(ch.timeStart);
                  setActiveTab('video');
                }}
                className="group rounded-3xl overflow-hidden glass-panel-elevated border border-white/10 hover:border-white/30 transition-all shadow-xl cursor-pointer"
              >
                <div className="h-44 relative overflow-hidden">
                  <img
                    src={ch.screenshot}
                    alt={ch.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full glass-panel text-[10px] font-mono font-bold">
                    Scene 0{ch.id} • {formatTime(ch.timeStart)}
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                    <span className="font-bold text-sm">{ch.title}</span>
                    <Play className="w-4 h-4 opacity-75 group-hover:opacity-100 group-hover:scale-110 transition-all" />
                  </div>
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="text-xs font-semibold" style={{ color: themeConfig.primaryAccent }}>
                    {ch.subtitle}
                  </div>
                  <p className="text-[11px] opacity-70 leading-relaxed line-clamp-2">
                    {ch.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
