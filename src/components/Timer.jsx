import React, { useRef, useState, useEffect } from "react";
import { Play, Square, RotateCcw, Bell } from "lucide-react";

export default function Timer({ minutes = 60, sessionId }) {
  // Gunakan sessionId agar timer unik untuk setiap pasien
  const storageKey = `timer_${sessionId || "default"}`;
  const initialSeconds = minutes * 60;

  const [seconds, setSeconds] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef(null);
  const audioRef = useRef(new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3"));

  // Efek untuk memuat sisa waktu jika ada di storage
  useEffect(() => {
      const savedTime = localStorage.getItem(`timer_${sessionId}`);
      if (savedTime) {
        setSeconds(parseInt(savedTime));
      } else {
        setSeconds(minutes * 60); // Set sesuai durasi treatment jika tidak ada di storage
      }
      setIsActive(false); // Stop timer otomatis jika ganti sesi
    }, [minutes, sessionId]);

  // Efek untuk menyimpan waktu ke storage setiap detik saat aktif
  useEffect(() => {
    if (isActive && seconds > 0) {
      localStorage.setItem(storageKey, seconds.toString());
    }
    if (seconds === 0) {
      handleTimeUp();
    }
  }, [seconds, isActive]);

  const handleTimeUp = () => {
    stop();
    audioRef.current.play().catch(e => console.log("Audio play failed"));
    alert("Waktu Treatment Telah Habis!");
    localStorage.removeItem(storageKey);
  };

  const start = () => {
    if (isActive || seconds <= 0) return;
    setIsActive(true);
    intervalRef.current = setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
  };

  const stop = () => {
    setIsActive(false);
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  const reset = () => {
    if (window.confirm("Reset timer ke waktu awal?")) {
      stop();
      setSeconds(initialSeconds);
      localStorage.removeItem(storageKey);
    }
  };

  const pad = (v) => String(v).padStart(2, "0");
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <div className="flex flex-col items-center gap-6 p-6 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 w-full">
      
      {/* STATUS INDICATOR */}
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-ping' : 'bg-red-500'}`}></div>
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
          {isActive ? 'Treatment in Progress' : 'Timer Paused'}
        </span>
      </div>

      {/* DISPLAY */}
      <div className="relative group">
        <div className="text-6xl font-black font-mono tracking-tighter text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.3)]">
          {pad(mins)}:{pad(secs)}
        </div>
        {/* Progress Circle (Decorative) */}
        <div className="absolute -inset-4 border-2 border-emerald-500/10 rounded-full scale-110 group-hover:rotate-180 transition-all duration-1000"></div>
      </div>

      {/* CONTROLS */}
      <div className="flex items-center gap-3 w-full">
        {!isActive ? (
          <button
            onClick={start}
            className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black py-3 rounded-2xl font-bold transition-all shadow-lg active:scale-95"
          >
            <Play size={18} fill="currentColor" /> START
          </button>
        ) : (
          <button
            onClick={stop}
            className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-black py-3 rounded-2xl font-bold transition-all shadow-lg active:scale-95"
          >
            <Square size={18} fill="currentColor" /> STOP
          </button>
        )}

        <button
          onClick={reset}
          title="Reset Timer"
          className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl transition-all border border-white/10"
        >
          <RotateCcw size={18} />
        </button>
      </div>

      {/* INFO QUICK BOX */}
      <div className="w-full grid grid-cols-2 gap-2 text-center">
        <div className="p-2 bg-black/20 rounded-xl border border-white/5">
          <p className="text-[8px] text-gray-500 uppercase">Target</p>
          <p className="text-xs font-bold">{minutes} Min</p>
        </div>
        <div className="p-2 bg-black/20 rounded-xl border border-white/5">
          <p className="text-[8px] text-gray-500 uppercase">Alert</p>
          <Bell size={12} className="mx-auto mt-1 text-emerald-500" />
        </div>
      </div>

    </div>
  );
}