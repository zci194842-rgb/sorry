import React, { useState, useEffect, useRef } from 'react';
import {
  Heart,
  Share2,
  Copy,
  Sparkles,
  Smile,
  Compass,
  Music,
  Music4,
  RotateCcw,
  Smartphone,
  Check,
  ExternalLink,
  HeartHandshake,
  User,
  MessageCircle,
  Palette,
  Eye,
  Settings,
  HeartCrack,
} from 'lucide-react';
import { ApologyCardConfig, ApologyTheme } from './types';
import { THEME_STYLES, DEFAULT_CONFIG, TELEPORT_PHRASES, SUCCESS_MESSAGES } from './constants';
import ConfettiCanvas from './components/ConfettiCanvas';
import RainOverlay from './components/RainOverlay';
import FishGame from './components/FishGame';

// Load our cute mascot image
const mascotImg = "/src/assets/images/grey.png";

export default function App() {
  const [isPlayingSound, setIsPlayingSound] = useState(false);
  const [config, setConfig] = useState<ApologyCardConfig>(DEFAULT_CONFIG);
  const [attempts, setAttempts] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successPhrase, setSuccessPhrase] = useState('');
  const [noBtnPosition, setNoBtnPosition] = useState<{ top: string; left: string } | null>(null);
  const [copied, setCopied] = useState(false);
  
  // Easter eggs: Rain music & Big Fish Eat Small Fish Game
  const [showFishGame, setShowFishGame] = useState(false);
  const [isPlayingRainMusic, setIsPlayingRainMusic] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Custom image upload states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  // Tabs for mobile layout
  const [mobileTab, setMobileTab] = useState<'create' | 'preview'>('preview');
  
  // Track if this page was loaded via a shared link
  const [isSharedView, setIsSharedView] = useState(false);
  
  // Floating bubble animation tracker
  const [bubbles, setBubbles] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
  const bubbleIdCounter = useRef(0);

  // Compress image on the client side to keep URL sizes lightweight (around 1-3KB max)
  const compressAndSetImage = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setImageError('请选择有效的图片文件哦 🥺');
      return;
    }
    setImageError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 150; 
        let width = img.width;
        let height = img.height;
        
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          try {
            // 0.4 quality is excellent for vector stickers or cute photos, keeping size extremely small
            const compressed = canvas.toDataURL('image/jpeg', 0.4);
            setConfig((prev) => ({ ...prev, customImage: compressed }));
          } catch (e) {
            setConfig((prev) => ({ ...prev, customImage: event.target?.result as string }));
          }
        } else {
          setConfig((prev) => ({ ...prev, customImage: event.target?.result as string }));
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Parse URL parameters for customized shared page
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    const from = params.get('from');
    const msg = params.get('msg');
    const theme = params.get('theme') as ApologyTheme;
    const btnY = params.get('btnY');
    const btnN = params.get('btnN');
    const img = params.get('img');

    if (to || from || msg || theme || img) {
      setIsSharedView(true);
      setMobileTab('preview');
      setConfig({
        targetName: to || DEFAULT_CONFIG.targetName,
        senderName: from || DEFAULT_CONFIG.senderName,
        message: msg || DEFAULT_CONFIG.message,
        theme: (theme && THEME_STYLES[theme]) ? theme : 'pink',
        yesButtonText: btnY || DEFAULT_CONFIG.yesButtonText,
        noButtonText: btnN || DEFAULT_CONFIG.noButtonText,
        customImage: img || undefined,
      });
    }
  }, []);

  // Synthesize pleasant sound effect using AudioContext
  const playSound = (type: 'chirp' | 'success') => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      const now = ctx.currentTime;
      
      if (type === 'chirp') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.15);
        
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'success') {
        // A cute cheerful arpeggio chord (C-E-G-C)
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
          const noteOsc = ctx.createOscillator();
          const noteGain = ctx.createGain();
          
          noteOsc.connect(noteGain);
          noteGain.connect(ctx.destination);
          
          noteOsc.type = 'triangle';
          noteOsc.frequency.value = freq;
          
          const noteStart = now + idx * 0.12;
          noteGain.gain.setValueAtTime(0, now);
          noteGain.gain.linearRampToValueAtTime(0.15, noteStart + 0.02);
          noteGain.gain.exponentialRampToValueAtTime(0.01, noteStart + 0.35);
          
          noteOsc.start(noteStart);
          noteOsc.stop(noteStart + 0.4);
        });
      }
    } catch (e) {
      console.warn('Audio Context error (usually blocked by browser auto-play policy):', e);
    }
  };

  // Move negative button to a random position
  const playRainMusic = () => {
    try {
      if (!audioRef.current) {
        // NetEase Outer Play API endpoint for 王心凌 - 变成陌生人 (ID 25642738)
        const audio = new Audio('https://music.163.com/song/media/outer/url?id=25642738.mp3');
        audio.loop = true;
        audio.volume = 0.55;
        audioRef.current = audio;
      }
      audioRef.current.play().then(() => {
        setIsPlayingRainMusic(true);
      }).catch(err => {
        console.warn("Autoplay blocked or playback error:", err);
      });
    } catch (e) {
      console.error("Failed to play NetEase background audio:", e);
    }
  };

  const toggleRainMusic = () => {
    if (audioRef.current) {
      if (isPlayingRainMusic) {
        audioRef.current.pause();
        setIsPlayingRainMusic(false);
      } else {
        audioRef.current.play().then(() => {
          setIsPlayingRainMusic(true);
        }).catch(err => {
          console.warn("Could not toggle music play:", err);
        });
      }
    } else {
      playRainMusic();
    }
  };

  const teleportButton = () => {
    playSound('chirp');
    
    // Choose a random position inside the relative mobile frame
    const randomTop = Math.floor(Math.random() * 65 + 15) + '%';
    const randomLeft = Math.floor(Math.random() * 70 + 10) + '%';
    
    setNoBtnPosition({ top: randomTop, left: randomLeft });
    
    setAttempts((prev) => {
      const nextVal = prev + 1;
      if (nextVal >= 50 && !isPlayingRainMusic) {
        playRainMusic();
      }
      if (nextVal >= 100) {
        setShowFishGame(true);
      }
      return nextVal;
    });

    // Create a cute bubble pop effect at random location or target area
    const cuteReactions = ['哎呀你抓不到我 😜', '点错了点错了！🤫', '哼～原谅我嘛！💖', '就不准你不理我！🐣', '再考虑一下 🥺'];
    const text = cuteReactions[Math.floor(Math.random() * cuteReactions.length)];
    
    // Spawn floating feedback
    const id = bubbleIdCounter.current++;
    setBubbles((prev) => [...prev, {
      id,
      x: Math.random() * 60 + 20, // percentage coordinate
      y: Math.random() * 40 + 30,
      text
    }]);

    // Clean up bubbles after animation
    setTimeout(() => {
      setBubbles((prev) => prev.filter((b) => b.id !== id));
    }, 2000);
  };

  // Handle successful forgiveness
  const handleForgive = () => {
    // Play success celebration audio
    playSound('success');
    
    // Select dynamic success phrase if not already decided
    const randomSuccess = SUCCESS_MESSAGES[Math.floor(Math.random() * SUCCESS_MESSAGES.length)];
    setSuccessPhrase(randomSuccess);
    setIsSuccess(true);
  };

  // Reset page state to try again
  const handleResetCard = () => {
    setIsSuccess(false);
    setAttempts(0);
    setNoBtnPosition(null);
    setShowFishGame(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlayingRainMusic(false);
  };

  // Generate a shareable URL of the card
  const getShareUrl = () => {
    const baseUrl = window.location.origin + window.location.pathname;
    const params: Record<string, string> = {
      to: config.targetName,
      from: config.senderName,
      msg: config.message,
      theme: config.theme,
      btnY: config.yesButtonText,
      btnN: config.noButtonText,
    };
    if (config.customImage) {
      params.img = config.customImage;
    }
    const query = new URLSearchParams(params).toString();
    return `${baseUrl}?${query}`;
  };

  // Copy shared link to clipboard
  const handleCopyLink = () => {
    const url = getShareUrl();
    navigator.clipboard.writeText(url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch((err) => {
        console.error('Failed to copy text: ', err);
      });
  };

  const activeTheme = THEME_STYLES[config.theme] || THEME_STYLES.pink;

  // Let the positive button grow larger on each failed attempt
  const yesButtonScale = Math.min(1 + attempts * 0.15, 2.5);

  return (
    <div className={`min-h-screen w-full font-sans transition-colors duration-500 overflow-x-hidden p-3 md:p-6 lg:p-8 flex flex-col items-center justify-center bg-[#F9F7F2] relative`}>
      
      {/* Natural noise grain overlay */}
      <div className="absolute inset-0 natural-grain-overlay -z-10 pointer-events-none" />

      {/* Background ambient accents */}
      <div className="absolute top-0 right-0 w-[40vw] h-[40vw] max-w-[600px] bg-[#E8E4D9]/40 rounded-full blur-[100px] -z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] max-w-[600px] bg-[#5A5A40]/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

      {/* Shared/Viewer Ribbon header if loaded via a customized link */}
      {isSharedView && (
        <div className="w-full max-w-xl mb-4 bg-white/90 backdrop-blur-md border border-[#E8E4D9] rounded-2xl p-4 shadow-xl shadow-[#5A5A4008] flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left z-20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#F2EDE4] rounded-xl text-[#5A5A40] animate-pulse">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#3D3D2F]">
                专属诚挚道歉卡片已送达 ✨
              </p>
              <p className="text-xs text-[#8E8E76]">
                这是 <span className="font-bold text-[#5A5A40]">{config.senderName}</span> 特意为你定制的互动道歉卡
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setIsSharedView(false);
              setMobileTab('create');
              // Clear query parameters in URL without page refresh
              window.history.pushState({}, document.title, window.location.pathname);
            }}
            className="px-4 py-2 bg-[#5A5A40] hover:bg-[#4A4A35] text-[#F9F7F2] rounded-xl text-xs font-semibold shadow-sm transition-all duration-200"
          >
            我也要制作一个 ➔
          </button>
        </div>
      )}

      {/* Main layout grid */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* LEFT COLUMN: Setup Panel / Configurator (Hidden in direct viewing mode unless toggled) */}
        {(!isSharedView || mobileTab === 'create') && (
          <div className="lg:col-span-5 flex flex-col bg-white/85 backdrop-blur-md rounded-3xl border border-[#E8E4D9] shadow-xl shadow-[#5A5A400a] overflow-hidden z-10 transition-all duration-300">
            {/* Creator Header */}
            <div className="p-6 border-b border-[#E8E4D9] bg-[#F2EDE4]/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#5A5A40] flex items-center justify-center text-[#F9F7F2] font-bold text-sm shadow-md shadow-[#5A5A40]/15">
                  💝
                </div>
                <div>
                  <h1 className="text-base font-bold text-[#3D3D2F]">
                    道歉信互动卡制作台
                  </h1>
                  <p className="text-xs text-[#8E8E76]">
                    定制你的专属誓言，让人无法拒绝
                  </p>
                </div>
              </div>
              <div className="text-xs text-[#5A5A40] font-medium bg-[#E8E4D9]/60 px-2.5 py-1 rounded-md flex items-center gap-1">
                <Music className="w-3 h-3 animate-spin" style={{ animationDuration: '6s' }} /> Sound On
              </div>
            </div>

            {/* Config Form Body */}
            <div className="p-6 flex-1 flex flex-col gap-5 overflow-y-auto max-h-[75vh]">
              {/* Target Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-[#5A5A40] flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#5A5A40]" />
                  道歉对象姓名 (xx)
                </label>
                <input
                  type="text"
                  maxLength={12}
                  placeholder="如: 小可爱、婷婷先辈"
                  value={config.targetName}
                  onChange={(e) => setConfig({ ...config, targetName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8E4D9] focus:border-[#5A5A40] focus:ring-2 focus:ring-[#F2EDE4] outline-none transition-all text-sm text-[#3D3D2F]"
                />
              </div>

              {/* Sender Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-[#5A5A40] flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4 text-[#5A5A40]" />
                  你的署名 (发送者)
                </label>
                <input
                  type="text"
                  maxLength={12}
                  placeholder="如: 爱你的阿强、知错的猪猪"
                  value={config.senderName}
                  onChange={(e) => setConfig({ ...config, senderName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8E4D9] focus:border-[#5A5A40] focus:ring-2 focus:ring-[#F2EDE4] outline-none transition-all text-sm text-[#3D3D2F]"
                />
              </div>

              {/* Message Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-[#5A5A40] flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-[#5A5A40]" />
                  道歉主文案
                </label>
                <textarea
                  rows={2}
                  maxLength={40}
                  placeholder="如: 对不起，我们还是好朋友吗？"
                  value={config.message}
                  onChange={(e) => setConfig({ ...config, message: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8E4D9] focus:border-[#5A5A40] focus:ring-2 focus:ring-[#F2EDE4] outline-none transition-all text-sm text-[#3D3D2F] resize-none"
                />
                <span className="text-[10px] text-right text-[#8E8E76]">
                  {config.message.length}/40 字
                </span>
              </div>

              {/* Sticker / Mascot Upload Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#5A5A40] flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#5A5A40] animate-pulse" />
                    心意卡主图表情包
                  </span>
                  {config.customImage && (
                    <button
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, customImage: undefined }))}
                      className="text-[10px] text-rose-500 hover:underline cursor-pointer font-sans"
                    >
                      恢复默认灰色小猫 🐈
                    </button>
                  )}
                </label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      compressAndSetImage(e.dataTransfer.files[0]);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border border-dashed rounded-2xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-250 ${
                    isDragging
                      ? 'border-[#5A5A40] bg-[#F2EDE4]/30 scale-[0.99]'
                      : 'border-[#E8E4D9] hover:border-[#5A5A40] bg-[#F2EDE4]/10 hover:bg-[#F2EDE4]/20'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        compressAndSetImage(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                  />
                  {config.customImage ? (
                    <div className="flex items-center gap-3 w-full">
                      <img
                        src={config.customImage}
                        alt="Custom user uploaded sticker"
                        className="w-11 h-11 object-cover rounded-xl border border-[#E8E4D9]"
                      />
                      <div className="flex-1 min-w-0 text-left">
                        <p className="text-[10.5px] font-semibold text-[#3D3D2F] truncate font-cute">
                          已自定义专属图片 ✨
                        </p>
                        <p className="text-[9.5px] text-[#8E8E76] font-sans">
                          点击或拖拽可重新更换
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-1">
                      <div className="mx-auto w-7 h-7 rounded-full bg-[#E8E4D9]/50 flex items-center justify-center text-[#5A5A40] mb-1 text-xs">
                        📷
                      </div>
                      <p className="text-[10.5px] font-semibold text-[#5A5A40]">
                        点击或拖拽图片到这里上传
                      </p>
                      <p className="text-[9.5px] text-[#8E8E76] mt-0.5 font-sans">
                        默认使用 grey.png 灰色小猫
                      </p>
                    </div>
                  )}
                </div>
                {imageError && (
                  <p className="text-[9.5px] text-rose-500 font-medium">
                    {imageError}
                  </p>
                )}
              </div>

              {/* Theme Selector */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-[#5A5A40] flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-[#5A5A40]" />
                  精美主题色调
                </label>
                <div className="grid grid-cols-5 gap-2.5">
                  {(Object.keys(THEME_STYLES) as ApologyTheme[]).map((themeKey) => {
                    const themeObj = THEME_STYLES[themeKey];
                    const isSelected = config.theme === themeKey;
                    return (
                      <button
                        key={themeKey}
                        onClick={() => setConfig({ ...config, theme: themeKey })}
                        className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all border-2 ${
                          isSelected
                            ? 'border-[#5A5A40] bg-[#F2EDE4]/50 text-[#5A5A40] scale-[1.02]'
                            : 'border-transparent bg-slate-50 hover:border-slate-200 text-slate-500'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full border border-black/5 shadow-inner`}
                          style={{
                            background: themeKey === 'pink' ? '#F2EDE4' :
                                        themeKey === 'purple' ? '#E8E7F0' :
                                        themeKey === 'blue' ? '#D3E2DF' :
                                        themeKey === 'peach' ? '#F2E3D2' :
                                        '#E5E9DC'
                          }}
                        />
                        <span className="text-[10px] font-medium truncate w-full text-center">
                          {themeObj.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Buttons text */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#8E8E76]">同意按钮文字</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={config.yesButtonText}
                    onChange={(e) => setConfig({ ...config, yesButtonText: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#E8E4D9] focus:border-[#5A5A40] outline-none text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#8E8E76]">拒绝初始文字</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={config.noButtonText}
                    onChange={(e) => setConfig({ ...config, noButtonText: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#E8E4D9] focus:border-[#5A5A40] outline-none text-xs"
                  />
                </div>
              </div>

              {/* Action: Copy Link */}
              <div className="mt-auto pt-4 border-t border-[#E8E4D9] flex flex-col gap-3">
                <button
                  onClick={handleCopyLink}
                  className="w-full py-3 px-4 bg-[#5A5A40] hover:bg-[#4A4A35] active:bg-[#3D3D2F] text-[#F9F7F2] rounded-2xl font-bold text-sm shadow-md shadow-[#5A5A40]/10 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 animate-scale-up" />
                      专属连接已复制！去发给他吧～
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      一键复制专属道歉链接 🔗
                    </>
                  )}
                </button>
                <p className="text-[10px] text-center text-[#8E8E76]">
                  复制链接后发送给微信/QQ好友，好友打开即是你的专属配置页面。
                </p>
              </div>
            </div>
          </div>
        )}

        {/* RIGHT COLUMN: Phone Simulator Preview card */}
        <div className={`col-span-1 ${isSharedView ? 'lg:col-span-12 max-w-lg mx-auto w-full' : 'lg:col-span-7'} flex flex-col justify-center items-center`}>
          
          {/* Mobile responsive toggle tabs */}
          {!isSharedView && (
            <div className="lg:hidden flex items-center bg-white p-1 rounded-2xl border border-[#E8E4D9] shadow-md mb-4 w-full max-w-sm">
              <button
                onClick={() => setMobileTab('create')}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  mobileTab === 'create'
                    ? 'bg-[#5A5A40] text-white shadow-md'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                定制卡片
              </button>
              <button
                onClick={() => setMobileTab('preview')}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  mobileTab === 'preview'
                    ? 'bg-[#5A5A40] text-white shadow-md'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                预览效果 ({activeTheme.name})
              </button>
            </div>
          )}

          {/* iPhone Mockup Frame */}
          {((isSharedView || mobileTab === 'preview')) && (
            <div className="relative w-full max-w-[390px] aspect-[9/19] bg-slate-900 rounded-[50px] p-3.5 shadow-2xl shadow-slate-900/40 border-[4px] border-slate-700 ring-1 ring-slate-800 flex flex-col overflow-hidden select-none">
              
              {/* iPhone Notch Sensory Area */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-b-2xl z-40 flex items-center justify-center">
                <div className="w-12 h-1 bg-white/10 rounded-full mb-1" />
              </div>

              {/* Inner Webview Screen content */}
              <div className={`w-full h-full rounded-[38px] ${activeTheme.bg} overflow-hidden flex flex-col relative`}>
                
                {/* Big Fish Eat Small Fish Mini-Game Easter Egg at 100 Rejects */}
                {showFishGame && (
                  <FishGame
                    onSuccess={handleForgive}
                    onClose={() => setShowFishGame(false)}
                    senderName={config.senderName}
                    targetName={config.targetName}
                  />
                )}

                {/* Custom Confetti explosion canvas */}
                <ConfettiCanvas active={isSuccess} color={activeTheme.primaryHex} />

                {/* Simulated Signal top status bar */}
                <div className="h-9 px-6 pt-2 flex items-center justify-between text-[11px] text-[#4A4A4A] font-medium z-30">
                  <span>20:34 📱</span>
                  <div className="flex items-center gap-1.5">
                    <span>📡</span>
                    <span>🔋 85%</span>
                  </div>
                </div>

                {/* Mock WeChat WebView Navbar Header */}
                <div className="h-11 px-4 border-b border-black/[0.04] bg-white/[0.15] backdrop-blur-md flex items-center justify-between text-[#4A4A4A] z-20">
                  <button onClick={handleResetCard} className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-lg active:scale-95 transition-all outline-none" title="重置卡片">
                    ✕
                  </button>
                  <span className="text-xs font-bold truncate max-w-[150px]">
                    {config.message && config.message.includes('？') 
                      ? config.message.split('？')[0] + '？'
                      : '可以成为我的恋人吗？'}
                  </span>
                  
                  {/* Music Player control badge when rainy atmosphere starts */}
                  {attempts >= 50 ? (
                    <button
                      onClick={toggleRainMusic}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all bg-sky-950/20 text-sky-800 border border-sky-450/20 active:scale-90 ${isPlayingRainMusic ? 'animate-spin' : ''}`}
                      style={{ animationDuration: '4s' }}
                      title="变成陌生人 背景音乐"
                    >
                      <Music4 className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <div className="flex gap-1.5 pt-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4A4A4A]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4A4A4A]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4A4A4A]" />
                    </div>
                  )}
                </div>

                {/* WebView Body Frame Container */}
                <div className="flex-1 flex flex-col items-center justify-between p-6 relative overflow-hidden">
                  
                  {/* Rain Overlay Easter Egg at 50 Rejects */}
                  {attempts >= 50 && !isSuccess && !showFishGame && <RainOverlay />}

                  {/* Floating interaction feedback bubbles */}
                  <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden">
                    {bubbles.map((b) => (
                      <div
                        key={b.id}
                        style={{ top: b.y + '%', left: b.x + '%' }}
                        className="absolute bg-white/95 backdrop-blur-md border border-[#E8E4D9] px-3 py-1.5 rounded-xl text-[10px] font-semibold shadow-md animate-[floatUp_2s_ease-out_forwards] flex items-center gap-1.5 text-[#5A5A40] font-cute"
                      >
                        <span>💝</span>
                        <span>{b.text}</span>
                      </div>
                    ))}
                  </div>

                  {/* Top section: Apology sender badge */}
                  <div className={`mt-2 ${activeTheme.badgeBg} backdrop-blur-md px-3 py-1.5 rounded-full text-[9px] font-bold tracking-widest uppercase border border-white/50 shadow-sm animate-bounce flex items-center gap-1 text-center font-cute`}>
                    <span>🕊️</span>
                    <span>来自【{config.senderName}】的亲笔道歉信</span>
                  </div>

                  {/* SUCCESS OR ACTIVE CARD SCREEN */}
                  {!isSuccess ? (
                    /* ACTIVE APOLOGY CARD VIEW */
                    <div className="flex-1 w-full flex flex-col items-center justify-center gap-6 mt-2">
                      
                      {/* Mascot Polaroid/Gallery Framed Style from Design */}
                      <div className="relative w-48 h-[220px] bg-white p-3 shadow-lg shadow-[#5A5A4010] border border-[#E8E4D9] flex flex-col rounded-sm rotate-[-1.5deg] transition-all duration-300 hover:rotate-[0deg] hover:scale-105">
                        <div className="w-full flex-1 bg-[#F2EDE4] flex items-center justify-center overflow-hidden relative rounded-xs">
                          {/* Noise grain on the photo background */}
                          <div className="absolute inset-0 natural-grain-overlay opacity-[0.05]" />
                          
                          <img
                            src={config.customImage || mascotImg}
                            alt="Apology mascot holding heart"
                            referrerPolicy="no-referrer"
                            className="w-36 h-36 object-contain relative z-10 select-none pointer-events-none drop-shadow-sm transition-transform duration-300 animate-pulse"
                          />
                        </div>
                        <div className="h-8 flex items-center justify-center">
                          <p className="text-[#8E8E76] text-[7.5px] font-light tracking-[0.2em] italic uppercase font-cute">OUR PRECIOUS MOMENT</p>
                        </div>
 
                        {/* Speech Bubble when hovering / multiple attempts */}
                        {attempts > 0 && (
                          <div className="absolute -top-3 right-0 bg-white border border-[#E8E4D9] px-2.5 py-1.5 rounded-2xl shadow-lg text-[9px] text-[#5A5A40] font-cute font-semibold max-w-[120px] leading-tight animate-bounce z-20">
                            我会一直等你的原谅 🥺
                          </div>
                        )}


                      </div>

                      {/* Decisive Apology Text block */}
                      <div className="text-center px-3 flex flex-row items-center justify-center gap-2 flex-wrap">
                        <p className={`font-cute text-lg font-normal ${activeTheme.text} leading-relaxed tracking-tight`}>
                          {config.message}
                        </p>
                        <span className={`font-cute text-lg font-normal ${activeTheme.accentText} tracking-wider animate-pulse`}>
                          {config.targetName}
                        </span>
                      </div>

                      {/* Interactive Tricky Buttons Container */}
                      <div className="w-full flex justify-center items-center gap-4 mt-1 min-h-[64px] relative">
                        
                        {/* Positive Agreement Button (可以 / 当然是) */}
                        <button
                          onClick={handleForgive}
                          style={{ transform: `scale(${yesButtonScale})` }}
                          className={`min-w-[90px] py-2.5 px-5 rounded-full text-xs font-bold tracking-widest uppercase shadow-md text-center transition-all duration-300 cursor-pointer ${activeTheme.btnYes} z-10 flex items-center justify-center gap-1 font-sans`}
                        >
                          <Smile className="w-3.5 h-3.5 fill-white/10" />
                          <span>{config.yesButtonText}</span>
                        </button>

                        {/* Teleporting Negative Button (不要 / 哼) */}
                        <button
                          onClick={teleportButton}
                          onMouseEnter={teleportButton}
                          onTouchStart={(e) => {
                            e.preventDefault();
                            teleportButton();
                          }}
                          style={{
                            position: noBtnPosition ? 'absolute' : 'static',
                            top: noBtnPosition?.top,
                            left: noBtnPosition?.left,
                            transition: noBtnPosition ? 'all 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275)' : 'none',
                          }}
                          className={`min-w-[90px] py-2.5 px-4 rounded-full text-xs font-bold tracking-wider text-center pointer-events-auto transition-all shadow-sm ${activeTheme.btnNo} z-25 flex items-center justify-center gap-1 font-sans`}
                        >
                          <HeartCrack className="w-3.5 h-3.5" />
                          <span>
                            {attempts > 0 
                              ? (TELEPORT_PHRASES[Math.min(attempts, TELEPORT_PHRASES.length - 1)] || config.noButtonText)
                              : config.noButtonText}
                          </span>
                        </button>

                      </div>
                    </div>
                  ) : (
                    /* SUCCESS / CELEBRATION CHERISHED VIEW */
                    <div className="flex-1 w-full flex flex-col items-center justify-center gap-6 mt-4 animate-scale-up">
                      
                      {/* Happy Mascot Victory Stage */}
                      <div className="relative w-48 h-[220px] bg-white p-3 shadow-lg shadow-[#5A5A4010] border border-[#E8E4D9] flex flex-col rounded-sm rotate-[1.5deg] animate-scale-up">
                        <div className="w-full flex-1 bg-[#F2EDE4] flex items-center justify-center overflow-hidden relative rounded-xs">
                          <div className="absolute inset-0 bg-gradient-to-t from-amber-100/20 to-transparent" />
                          <div className="absolute inset-0 natural-grain-overlay opacity-[0.05]" />
                          
                          {/* Animated Heart Spray Background */}
                          <div className="absolute inset-0 z-0 pointer-events-none">
                            <Heart className="absolute top-2 left-2 text-rose-400 w-3.5 h-3.5 animate-bounce fill-rose-300" style={{ animationDelay: '0.1s' }} />
                            <Heart className="absolute top-4 right-2 text-rose-400 w-3 h-3 animate-bounce fill-rose-300" style={{ animationDelay: '0.3s' }} />
                            <Heart className="absolute bottom-2 left-4 text-pink-400 w-3 h-3 animate-bounce fill-pink-300" style={{ animationDelay: '0.5s' }} />
                          </div>

                          <img
                            src={config.customImage || mascotImg}
                            alt="Happy apology mascot"
                            referrerPolicy="no-referrer"
                            className="w-36 h-36 object-contain relative z-10 select-none pointer-events-none drop-shadow-md animate-bounce"
                          />
                        </div>
                        <div className="h-8 flex items-center justify-center">
                          <p className="text-[#8E8E76] text-[7.5px] font-light tracking-[0.2em] italic uppercase font-cute">HAPPY TOGETHER ALWAYS</p>
                        </div>
                      </div>

                      {/* Sweet text response */}
                      <div className="text-center px-4 flex flex-col gap-2 z-10">
                        <h3 className="font-cute text-xl font-normal text-rose-700 tracking-wide">
                          🎉 和好成功啦！
                        </h3>
                        <p className={`text-xs font-semibold ${activeTheme.text} leading-relaxed font-cute`}>
                          {successPhrase}
                        </p>
                        <p className="text-[9.5px] text-slate-500 bg-white/75 p-2.5 rounded-xl border border-[#E8E4D9] mt-1 italic font-cute">
                          "{config.targetName} 的决定：原谅他吧，人非圣贤孰能无过嘛，谁叫他这么可爱～"
                        </p>
                      </div>

                      {/* Close/Try Again Button */}
                      <button
                        onClick={handleResetCard}
                        className="py-2 px-5 bg-white hover:bg-slate-50 border border-[#E8E4D9] rounded-xl text-[10px] font-bold text-slate-600 transition-all shadow-sm z-15 flex items-center gap-1.5 hover:shadow-md cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>再玩一次</span>
                      </button>
                    </div>
                  )}

                  {/* Interactive Status indicator */}
                  <div className="w-full flex items-center justify-between text-[9px] text-[#5A5A40] opacity-80 border-t border-black/[0.05] pt-3 z-10 font-mono">
                    <div className="flex items-center gap-1">
                      <span>🔄 Attempts: {attempts}</span>
                    </div>
                    <span>🔒 Client Encrypted Link</span>
                  </div>

                </div>
              </div>
            </div>
          )}

        </div>
        
      </div>
    </div>
  );
}
