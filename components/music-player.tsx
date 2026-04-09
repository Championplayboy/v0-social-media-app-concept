'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';

interface MusicPlayerProps {
  isVisible: boolean;
  onClose: () => void;
}

// MP3 tracks playlist
const PLAYLIST = [
  {
    id: '1',
    title: 'I Love The Dough',
    artist: 'The Notorious B.I.G. Ft. Jay-Z',
    url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/The_Notorious_B.I.G._-_I_love_the_dough_Ft._Jay-Z_Angela_Winbush_%28mp3.pm%29-idutFvQHzX5K9HLbuc5mqcY21IJkRO.mp3',
  },
  {
    id: '2',
    title: 'Track 2',
    artist: 'Unknown',
    url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1000002425-I0dOl2Tv9vTe9pDLxjRIKtHAXuFr54.mp3',
  },
  {
    id: '3',
    title: 'Recorder Mix',
    artist: 'Unknown',
    url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/XRecorder_Edited_22042024_044431-JZhnoaHxMPPDlSbBfdmDJxdGImKjPh.mp3',
  },
  {
    id: '4',
    title: 'Fly Like Cloud 10',
    artist: 'Unknown',
    url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Fly%20like%20cloud%2010-rr9KYn1egAqekZk3GOaY1tvQdsz3W0.mp3',
  },
  {
    id: '5',
    title: 'The Most Beautiful Girl',
    artist: 'Raheem The Dream',
    url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Raheem_the_Dream_-_The_Most_Beautiful_Girl_In_The_World_%28mp3.pm%29%20%281%29-n7Obt6REmCsqhA07dGuhIvuksuYr0h.mp3',
  },
  {
    id: '6',
    title: 'Track 6',
    artist: 'Unknown',
    url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1000001760-4hiDo8Er0qST5PWMoEeQy0tSoMr29D.mp3',
  },
  {
    id: '7',
    title: 'Track 7',
    artist: 'Unknown',
    url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1000000750-Nn0Il0yUFElvec17fTBoNHCrfOvCxA.mp3',
  },
  {
    id: '8',
    title: 'My Body',
    artist: 'LSG',
    url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/lsg_-_my_body_gerald_levert__keith_sweat___johnny_gill1_-_lsg_-_my_body_gerald_levert__keith_sweat___johnny_gill1_%28zf.fm%29-aegYZ02M6bU3Brl2SJk2ZwRgSXZMyW.mp3',
  },
  {
    id: '9',
    title: "I'm Not Going To Marry",
    artist: 'Unknown',
    url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/I%27m%20not%20going%20to%20marry_83-Dp5esZjrpbi6ahQGoMlwrairYYv2RQ.mp3',
  },
  {
    id: '10',
    title: 'VIP Big Delph',
    artist: 'The Chop Doctors',
    url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/thechopdoctors_vipbigdelph-gZ6nFki318y4JlU5rXiZ3sT4ypg8KR.mp3',
  },
  {
    id: '11',
    title: 'Recorder Mix 2',
    artist: 'Unknown',
    url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/XRecorder_Edited_09092024_033253_093227-japJHChFAvSWu3pGw0MrCcxEwokZI7.mp3',
  },
];

export function MusicPlayer({ isVisible, onClose }: MusicPlayerProps) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTinyMode, setIsTinyMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = PLAYLIST[currentTrackIndex];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Set volume to 80%
    audio.volume = 0.8;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      // Auto-play next track
      const nextIndex = (currentTrackIndex + 1) % PLAYLIST.length;
      setCurrentTrackIndex(nextIndex);
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTrackIndex]);

  // Auto-play when track changes
  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(console.error);
    }
  }, [currentTrackIndex]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(console.error);
      }
      setIsPlaying(!isPlaying);
    }
  };

  const playTrack = (index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
  };

  const nextTrack = () => {
    const nextIndex = (currentTrackIndex + 1) % PLAYLIST.length;
    setCurrentTrackIndex(nextIndex);
  };

  const previousTrack = () => {
    const prevIndex = currentTrackIndex === 0 ? PLAYLIST.length - 1 : currentTrackIndex - 1;
    setCurrentTrackIndex(prevIndex);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  if (!isVisible) return null;

  // Tiny Mode UI
  if (isTinyMode) {
    return (
      <div className="fixed bottom-4 right-4 bg-black/90 backdrop-blur-lg border border-white/20 rounded-2xl p-3 z-50 shadow-2xl">
        <audio ref={audioRef} src={currentTrack.url} preload="auto" />
        
        <div className="flex items-center gap-3">
          {/* Now Playing Info */}
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate">{currentTrack.title}</p>
            <p className="text-white/60 text-xs truncate">{currentTrack.artist}</p>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={previousTrack}
              className="text-white/80 hover:text-white p-1"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
              </svg>
            </button>

            <button
              onClick={togglePlay}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2"
            >
              {isPlaying ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              )}
            </button>

            <button
              onClick={nextTrack}
              className="text-white/80 hover:text-white p-1"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16 18h2V6h-2zm-11-7l8.5-6v12z"/>
              </svg>
            </button>

            <button
              onClick={() => setIsTinyMode(false)}
              className="text-white/60 hover:text-white p-1"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-2">
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(currentTime / duration) * 100}%, rgba(255,255,255,0.2) ${(currentTime / duration) * 100}%, rgba(255,255,255,0.2) 100%)`
            }}
          />
        </div>
      </div>
    );
  }

  // Full Mode UI
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-lg border-t border-white/10 p-6 z-50 rounded-t-3xl max-h-[80vh] overflow-y-auto">
      <audio ref={audioRef} src={currentTrack.url} preload="auto" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-white text-xl font-bold">Music Player</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setIsTinyMode(true)}
            className="text-white/60 hover:text-white p-2"
            title="Minimize"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white p-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto">
        {/* Now Playing */}
        <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/10 rounded-xl flex items-center justify-center">
              <svg className="w-8 h-8 text-white/60" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
              </svg>
            </div>
            <div className="flex-1">
              <h4 className="text-white text-lg font-bold">{currentTrack.title}</h4>
              <p className="text-white/60">{currentTrack.artist}</p>
            </div>
          </div>

          {/* Progress */}
          <div className="mb-2">
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(currentTime / duration) * 100}%, rgba(255,255,255,0.2) ${(currentTime / duration) * 100}%, rgba(255,255,255,0.2) 100%)`
              }}
            />
          </div>
          <div className="flex justify-between text-white/60 text-sm">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 mt-4">
            <button
              onClick={previousTrack}
              className="text-white/80 hover:text-white p-2"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
              </svg>
            </button>

            <button
              onClick={togglePlay}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4"
            >
              {isPlaying ? (
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              )}
            </button>

            <button
              onClick={nextTrack}
              className="text-white/80 hover:text-white p-2"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16 18h2V6h-2zm-11-7l8.5-6v12z"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Playlist */}
        <div>
          <h4 className="text-white text-sm font-semibold mb-3 uppercase tracking-wide">Playlist</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {PLAYLIST.map((track, index) => (
              <button
                key={track.id}
                onClick={() => playTrack(index)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  index === currentTrackIndex
                    ? 'bg-blue-600/30 border border-blue-500/50'
                    : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex-shrink-0 w-8 h-8 bg-white/10 rounded flex items-center justify-center text-white/60 text-sm">
                  {index === currentTrackIndex && isPlaying ? (
                    <div className="flex gap-0.5">
                      <div className="w-0.5 h-3 bg-blue-400 animate-pulse" />
                      <div className="w-0.5 h-4 bg-blue-400 animate-pulse" style={{animationDelay: '150ms'}} />
                      <div className="w-0.5 h-3 bg-blue-400 animate-pulse" style={{animationDelay: '300ms'}} />
                    </div>
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className={`text-sm font-medium truncate ${
                    index === currentTrackIndex ? 'text-white' : 'text-white/80'
                  }`}>
                    {track.title}
                  </p>
                  <p className="text-xs text-white/50 truncate">{track.artist}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
