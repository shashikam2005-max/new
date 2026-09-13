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
  Smile,
  Trash2,
  Link as LinkIcon,
  HardDrive,
  Check,
  X,
  ExternalLink
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { saveVideoToDB, getVideoFromDB, deleteVideoFromDB } from '../utils/videoStorage';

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
  const [customVideoSrc, setCustomVideoSrc] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Persistent storage states
  const [videoOrigin, setVideoOrigin] = useState<'server' | 'indexedDB' | 'url' | null>(null);
  const [videoFileName, setVideoFileName] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [urlInputValue, setUrlInputValue] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeBlobUrlRef = useRef<string | null>(null);

  // Load persistent video on mount (Check server static asset -> IndexedDB -> Saved URL)
  useEffect(() => {
    let isMounted = true;

    async function initializeVideo() {
      // 1. Check if Stylecue_video.mp4 is already in the server public directory
      try {
        const checkRes = await fetch('/Stylecue_video.mp4', { method: 'HEAD' });
        if (checkRes.ok) {
          const contentType = checkRes.headers.get('content-type') || '';
          if (!contentType.includes('text/html')) {
            if (isMounted) {
              setCustomVideoSrc('/Stylecue_video.mp4');
              setVideoOrigin('server');
              setVideoFileName('Stylecue_video.mp4 (Server Asset)');
              return;
            }
          }
        }
      } catch (err) {
        // Continue fallback
      }

      // 2. Check IndexedDB persistent client storage
      try {
        const stored = await getVideoFromDB();
        if (stored && stored.blob) {
          const blobUrl = URL.createObjectURL(stored.blob);
          activeBlobUrlRef.current = blobUrl;
          if (isMounted) {
            setCustomVideoSrc(blobUrl);
            setVideoOrigin('indexedDB');
            setVideoFileName(stored.name || 'Stylecue_video.mp4');
            return;
          }
        }
      } catch (err) {
        console.warn('Could not read from IndexedDB:', err);
      }

      // 3. Check persistent localStorage URL
      const savedUrl = localStorage.getItem('stylecue_persistent_video_url');
      if (savedUrl && isMounted) {
        setCustomVideoSrc(savedUrl);
        setVideoOrigin('url');
        setVideoFileName(savedUrl.split('/').pop()?.split('?')[0] || 'Linked Video');
      }
    }

    initializeVideo();

    return () => {
      isMounted = false;
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
      }
    };
  }, []);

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
      if (videoRef.current.duration && !isNaN(videoRef.current.duration)) {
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

  // Upload video and permanently persist it
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);

      // Clean up previous blob URL if any
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
      }

      const newBlobUrl = URL.createObjectURL(file);
      activeBlobUrlRef.current = newBlobUrl;
      setCustomVideoSrc(newBlobUrl);
      setVideoFileName(file.name);
      setIsPlaying(true);
      setCurrentTime(0);

      // 1. Save directly into browser IndexedDB (guaranteed persistent across reloads)
      await saveVideoToDB(file, file.name);
      setVideoOrigin('indexedDB');

      // 2. Also save to server workspace public/ directory in background
      try {
        await fetch('/api/upload-video', {
          method: 'POST',
          body: file,
        });
      } catch (err) {
        // Non-critical, IndexedDB already holds it
      }

      setSaveToast('Video permanently saved! It will now auto-load on every visit.');
      setTimeout(() => setSaveToast(null), 5000);
    } catch (err) {
      console.error('Failed to store video permanently:', err);
      setSaveToast('Video loaded for this session.');
      setTimeout(() => setSaveToast(null), 4000);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Reset video and revert to interactive storyboard
  const handleResetVideo = async () => {
    try {
      await deleteVideoFromDB();
      localStorage.removeItem('stylecue_persistent_video_url');

      try {
        await fetch('/api/delete-video', { method: 'POST' });
      } catch (err) {}

      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
        activeBlobUrlRef.current = null;
      }

      setCustomVideoSrc(null);
      setVideoOrigin(null);
      setVideoFileName(null);
      setCurrentTime(0);
      setDuration(18);
      setIsPlaying(true);

      setSaveToast('Reset to default interactive video storyboard.');
      setTimeout(() => setSaveToast(null), 4000);
    } catch (err) {
      console.error('Error resetting video:', err);
    }
  };

  // Save persistent external video URL
  const handleSaveVideoUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const url = urlInputValue.trim();
    if (!url) return;

    if (activeBlobUrlRef.current) {
      URL.revokeObjectURL(activeBlobUrlRef.current);
      activeBlobUrlRef.current = null;
    }

    localStorage.setItem('stylecue_persistent_video_url', url);
    setCustomVideoSrc(url);
    setVideoOrigin('url');
    setVideoFileName(url.split('/').pop()?.split('?')[0] || 'Linked Video');
    setIsUrlModalOpen(false);
    setUrlInputValue('');
    setIsPlaying(true);
    setCurrentTime(0);

    setSaveToast('Video URL saved permanently! It will auto-load on every visit.');
    setTimeout(() => setSaveToast(null), 5000);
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
      {/* Toast Notification for Persistent Saving */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900/95 text-white border border-emerald-500/40 shadow-2xl backdrop-blur-xl text-xs font-mono">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{saveToast}</span>
            <button
              onClick={() => setSaveToast(null)}
              className="ml-2 text-white/60 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Header Info */}
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-10">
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
      </div>

      {/* Main Video Presentation Player */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left / Center: High-End Video Cinema Screen */}
        <div className="lg:col-span-8 space-y-4">
          {/* Active Video Status Banner (When Video is Persistently Stored) */}
          {customVideoSrc && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl glass-panel border border-emerald-500/25 bg-emerald-950/20 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="font-semibold text-emerald-400">
                  Video Saved Permanently
                </span>
                <span className="opacity-70 text-[11px] hidden sm:inline">
                  • Loads automatically on every visit ({videoFileName || 'Custom Video'})
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                  title="Upload another video to replace this one"
                >
                  <Upload className="w-3 h-3" />
                  Replace
                </button>
                <button
                  onClick={handleResetVideo}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 transition-colors text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                  title="Remove saved video and restore default showcase"
                >
                  <Trash2 className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>
          )}

          <div
            ref={containerRef}
            className="relative rounded-3xl overflow-hidden glass-panel-elevated border border-white/15 shadow-2xl aspect-video group bg-black flex flex-col justify-between"
          >
            {/* Native Video Element if uploaded or saved source */}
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
                  {/* Hidden File Input */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="video/mp4,video/webm,video/ogg,video/quicktime"
                    className="hidden"
                  />

                  {/* Upload video button */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="px-3 py-1.5 rounded-xl glass-panel border border-white/15 text-[11px] hover:bg-white/15 transition-all flex items-center gap-1.5 cursor-pointer"
                    title="Upload video file once — saved permanently in browser storage"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {isUploading ? 'Saving...' : customVideoSrc ? 'Replace MP4' : 'Upload & Save MP4'}
                    </span>
                  </button>

                  {/* URL Button */}
                  <button
                    onClick={() => setIsUrlModalOpen(true)}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                    title="Load video from URL"
                  >
                    <LinkIcon className="w-4 h-4" />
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

          {/* Persistent Upload Invitation Banner (Visible when default storyboard is shown) */}
          {!customVideoSrc && (
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-3xl glass-panel-elevated border border-white/15">
              <div className="flex items-center gap-3.5">
                <div
                  className="p-3 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${themeConfig.primaryAccent}20`, color: themeConfig.primaryAccent }}
                >
                  <HardDrive className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm sm:text-base">Upload Your Commercial Video Once</h4>
                  <p className="text-xs opacity-75 mt-0.5 leading-relaxed">
                    Uploaded video files are permanently cached in your browser storage and auto-loaded every time you visit. No repeated uploads required!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl font-bold text-xs text-slate-950 uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg hover:scale-105 active:scale-95 cursor-pointer"
                  style={{ backgroundColor: themeConfig.primaryAccent }}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploading ? 'Saving Video...' : 'Upload Video File'}</span>
                </button>

                <button
                  onClick={() => setIsUrlModalOpen(true)}
                  className="px-3.5 py-2.5 rounded-xl glass-panel border border-white/15 text-xs hover:bg-white/15 transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Or paste a link to a hosted video"
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Use URL</span>
                </button>
              </div>
            </div>
          )}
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

      {/* URL Video Link Modal */}
      {isUrlModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md p-6 rounded-3xl glass-panel-elevated border border-white/20 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LinkIcon className="w-5 h-5" style={{ color: themeConfig.primaryAccent }} />
                <h3 className="font-bold text-lg">Load Video from URL</h3>
              </div>
              <button
                onClick={() => setIsUrlModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs opacity-75 leading-relaxed">
              Enter a direct link to any MP4/WebM video file hosted on your CDN, Cloudinary, AWS S3, or website. This URL will be saved permanently so you never have to re-enter it.
            </p>

            <form onSubmit={handleSaveVideoUrl} className="space-y-4">
              <div>
                <input
                  type="url"
                  placeholder="https://example.com/Stylecue_video.mp4"
                  value={urlInputValue}
                  onChange={(e) => setUrlInputValue(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/20 text-white placeholder-white/40 text-sm focus:outline-none focus:border-white/50 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUrlModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg hover:opacity-90 cursor-pointer"
                  style={{ backgroundColor: themeConfig.primaryAccent }}
                >
                  Save & Play
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
