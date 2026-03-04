import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Rewind, FastForward, Download, Volume2 } from 'lucide-react';

interface AudioPlayerProps {
    audioUrl: string;
    title: string;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioUrl, title }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [playbackRate, setPlaybackRate] = useState(1);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.playbackRate = playbackRate;
        }
    }, [playbackRate]);

    const togglePlay = () => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
        }
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current) {
            setDuration(audioRef.current.duration);
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(e.target.value);
        if (audioRef.current) {
            audioRef.current.currentTime = (value / 100) * audioRef.current.duration;
            setProgress(value);
        }
    };

    const skip = (seconds: number) => {
        if (audioRef.current) {
            audioRef.current.currentTime += seconds;
        }
    };

    const formatTime = (time: number) => {
        if (isNaN(time)) return "0:00";
        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 pb-8 md:pb-4 shadow-2xl z-50">
            <audio
                ref={audioRef}
                src={`http://127.0.0.1:8000${audioUrl}`}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setIsPlaying(false)}
                autoPlay
            />

            <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">

                {/* Info */}
                <div className="flex-1 w-full flex flex-col justify-center">
                    <h4 className="font-bold text-slate-800 line-clamp-1">{title}</h4>
                    <p className="text-xs text-slate-500 flex items-center mt-1">
                        <Volume2 className="w-3 h-3 mr-1" />
                        AI Narration Active
                    </p>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center space-x-6">
                    <button onClick={() => skip(-10)} className="text-slate-600 hover:text-primary-600 transition-colors" aria-label="Rewind 10 seconds">
                        <Rewind className="w-6 h-6" />
                    </button>

                    <button
                        onClick={togglePlay}
                        className="w-14 h-14 flex items-center justify-center bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg transition-transform focus:scale-105 active:scale-95"
                        aria-label={isPlaying ? "Pause" : "Play"}
                    >
                        {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
                    </button>

                    <button onClick={() => skip(10)} className="text-slate-600 hover:text-primary-600 transition-colors" aria-label="Skip forward 10 seconds">
                        <FastForward className="w-6 h-6" />
                    </button>
                </div>

                {/* Progress & Speed */}
                <div className="flex-1 w-full flex items-center space-x-4">
                    <span className="text-xs font-medium text-slate-500 w-10 text-right">{formatTime(audioRef.current?.currentTime || 0)}</span>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={progress || 0}
                        onChange={handleSeek}
                        className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                        aria-label="Progress Bar"
                    />
                    <span className="text-xs font-medium text-slate-500 w-10">{formatTime(duration)}</span>

                    <div className="flex items-center space-x-2 pl-4 border-l border-slate-200">
                        <select
                            value={playbackRate}
                            onChange={(e) => setPlaybackRate(Number(e.target.value))}
                            className="bg-transparent text-sm font-semibold text-slate-700 outline-none cursor-pointer"
                            aria-label="Playback Speed"
                        >
                            <option value="0.75">0.75x</option>
                            <option value="1">1x</option>
                            <option value="1.25">1.25x</option>
                            <option value="1.5">1.5x</option>
                            <option value="2">2x</option>
                        </select>

                        <a href={`http://127.0.0.1:8000${audioUrl}`} download className="p-2 text-slate-400 hover:text-primary-600 transition-colors outline-none focus:ring-2 focus:ring-primary-500 rounded-lg">
                            <Download className="w-5 h-5" />
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AudioPlayer;
