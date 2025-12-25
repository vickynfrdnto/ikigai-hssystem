import React from "react";

export default function FloatingElements() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none">
      
      {/* Left Glow (Large Emerald Aura) */}
      <div
        className="
          absolute
          -top-32 -left-32
          w-[28rem] h-[28rem]
          rounded-full
          opacity-20
          blur-[120px]
          animate-float-slow
        "
        style={{
          background:
            "radial-gradient(circle at center, var(--emerald) 0%, rgba(30,120,82,0.4) 40%, rgba(0,0,0,0) 80%)",
        }}
      ></div>

      {/* Right Glow (Bright Accent) */}
      <div
        className="
          absolute
          bottom-[-120px]
          right-[-120px]
          w-[36rem] h-[36rem]
          rounded-full
          opacity-10
          blur-[140px]
          animate-float-reverse
        "
        style={{
          background:
            "radial-gradient(circle at center, var(--bright-green) 0%, rgba(76,175,80,0.4) 40%, rgba(0,0,0,0) 75%)",
        }}
      ></div>

      {/* Center Soft Mist (Deep Forest fog) */}
      <div
        className="
          absolute
          top-1/4 left-1/2 -translate-x-1/2
          w-[40rem] h-[15rem]
          opacity-[0.05]
          blur-[100px]
          animate-pulse-slow
        "
        style={{
          background:
            "linear-gradient(90deg, var(--deep), var(--emerald), transparent)",
        }}
      ></div>

    </div>
  );
}