import { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, Shield, ShieldAlert, Cpu, Activity } from 'lucide-react';

interface HeroProps {
  onScrollDown: () => void;
}

export default function Hero({ onScrollDown }: HeroProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMousePosition({ x, y });

      // 3D parallax tilt calculation for the emblem card
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const tiltX = (y - centerY) / 35; // Sensitivity
      const tiltY = (centerX - x) / 35;
      setTilt({ x: tiltX, y: tiltY });
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
    }
    return () => {
      if (container) {
        container.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, []);

  const titleWords = ["REPORT.", "VERIFY.", "RESOLVE."];

  return (
    <div
      ref={containerRef}
      id="hero"
      className="relative min-h-screen w-full flex flex-col justify-between items-center overflow-hidden bg-[#140202] text-white px-4 md:px-12 py-8 select-none"
    >
      {/* Dynamic Cursor Spotlight Effect */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40 transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle 500px at ${mousePosition.x}px ${mousePosition.y}px, rgba(28, 105, 212, 0.15), rgba(226, 35, 26, 0.05), transparent 70%)`
        }}
      />

      {/* Futuristic Grid Background Mesh */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Decorative ambient blurred nodes */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[#E2231A] opacity-[0.09] blur-[120px] animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-[#E2231A] opacity-[0.05] blur-[120px] animate-pulse-glow" style={{ animationDelay: '2s' }} />

      {/* Header / Brand Tag */}
      <div className="w-full max-w-7xl flex justify-between items-center z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-3"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-full border border-white/10 bg-black/40 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0066B1] to-[#E2231A] opacity-20" />
            <Shield className="w-5 h-5 text-[#1C69D4] relative z-10" />
          </div>
          <div>
            <span className="font-display font-black tracking-widest text-sm text-white block">CivicEye</span>
            <span className="font-mono text-[9px] tracking-wider text-gray-500 uppercase">CIVIC MONITORING OS v1.2</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="hidden sm:flex items-center gap-6"
        >
          <div className="flex items-center gap-2 font-mono text-xs text-gray-400">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>CENTRAL PLATFORM: SECURE</span>
          </div>
          <div className="px-3 py-1 rounded-full border border-white/5 bg-white/5 font-mono text-[10px] text-gray-400 tracking-wider">
            UTC: {new Date().toISOString().substring(11, 16)}
          </div>
        </motion.div>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center my-auto z-10">
        
        {/* Left: Cinematic Title & Slogan */}
        <div className="lg:col-span-7 flex flex-col items-start space-y-6">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-[#1C69D4]/30 bg-[#1C69D4]/10 text-[#1C69D4] text-xs font-mono tracking-wider uppercase">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            Automotive Grade Hyperlocal Action
          </div>

          <div className="flex flex-wrap gap-x-4 md:gap-x-6 gap-y-2 leading-none">
            {titleWords.map((word, index) => (
              <motion.h1
                key={index}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 0.2 + index * 0.15,
                  ease: [0.16, 1, 0.3, 1]
                }}
                className={`font-display text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter ${
                  index === 1 
                    ? 'text-transparent bg-clip-text bg-gradient-to-r from-[#1C69D4] to-[#E2231A]' 
                    : 'text-white'
                }`}
              >
                {word}
              </motion.h1>
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-gray-400 text-base md:text-lg max-w-xl font-sans font-light leading-relaxed"
          >
            A high-performance civic engine empowering communities to detect, verify, and resolve local municipal issues. Engineered for rapid, transparent, and gamified social utility.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap gap-4 pt-4"
          >
            <button
              onClick={onScrollDown}
              className="glass-button-primary px-8 py-3.5 rounded-sm font-display text-xs font-bold tracking-widest text-white uppercase cursor-pointer"
            >
              LAUNCH CONSOLE
            </button>
            <button
              onClick={onScrollDown}
              className="glass-button-secondary px-8 py-3.5 rounded-sm font-display text-xs font-bold tracking-widest text-white uppercase cursor-pointer"
            >
              EXPLORE ACTIVE MAP
            </button>
          </motion.div>
        </div>

        {/* Right: Rotating 3D Interactive Emblem Card (BMW Configurator-style) */}
        <div className="lg:col-span-5 flex justify-center items-center h-[320px] md:h-[450px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            style={{
              transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transformStyle: 'preserve-3d'
            }}
            className="relative w-72 h-96 rounded-2xl glass-card flex flex-col justify-between p-6 cursor-grab active:cursor-grabbing group transition-all duration-300 border border-white/10"
          >
            {/* Glossy highlight sheen overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/10 rounded-2xl pointer-events-none" />

            {/* M-Sport Accent Corner Lines */}
            <div className="absolute top-0 left-0 w-16 h-[2px] bg-gradient-to-r from-[#0066B1] via-[#8B3A8B] to-[#E2231A]" />
            <div className="absolute top-0 left-0 w-[2px] h-16 bg-gradient-to-b from-[#0066B1] via-[#8B3A8B] to-[#E2231A]" />

            {/* Top Indicator */}
            <div className="flex justify-between items-start" style={{ transform: 'translateZ(30px)' }}>
              <span className="font-mono text-[9px] text-[#1C69D4] tracking-widest uppercase font-semibold">COCKPIT UNIT</span>
              <Cpu className="w-4 h-4 text-[#E2231A] animate-pulse" />
            </div>

            {/* Centered Logo Globe with pulsating ring */}
            <div className="my-auto flex flex-col items-center justify-center space-y-4" style={{ transform: 'translateZ(50px)' }}>
              <div className="relative w-32 h-32 flex items-center justify-center rounded-full bg-black/40 border border-white/5 shadow-[0_0_50px_rgba(28,105,212,0.1)]">
                {/* Circular track border mimicking luxury car tachometer / watch dial */}
                <div className="absolute inset-1 rounded-full border border-dashed border-white/10 animate-spin-slow" />
                <div className="absolute inset-2.5 rounded-full border border-[#1C69D4]/20" />
                
                {/* Center glowing badge */}
                <div className="absolute w-20 h-20 rounded-full bg-[#120202] flex flex-col items-center justify-center border border-white/15 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#1C69D4]/20 opacity-40" />
                  <ShieldAlert className="w-8 h-8 text-[#E2231A]" />
                </div>
              </div>
              <div className="text-center">
                <span className="font-display font-black text-xl tracking-tight text-white block">SHIELD-V4</span>
                <span className="font-mono text-[8.5px] tracking-widest text-[#1C69D4] uppercase">Civic Security Node</span>
              </div>
            </div>

            {/* Bottom Telemetry Detail */}
            <div className="flex justify-between items-end border-t border-white/5 pt-4" style={{ transform: 'translateZ(20px)' }}>
              <div>
                <span className="font-mono text-[8px] text-gray-500 uppercase block">ACTIVE REPORTERS</span>
                <span className="font-display font-extrabold text-sm text-white">4,812 / SEC</span>
              </div>
              <div className="text-right">
                <span className="font-mono text-[8px] text-gray-500 uppercase block">GRID HEALTH</span>
                <span className="font-mono text-xs text-emerald-500 font-semibold uppercase">98.4% OK</span>
              </div>
            </div>
          </motion.div>
        </div>

      </div>

      {/* Floating Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 1,
          delay: 1,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "easeInOut"
        }}
        onClick={onScrollDown}
        className="flex flex-col items-center space-y-2 cursor-pointer z-10 py-2"
      >
        <span className="font-mono text-[8.5px] text-gray-500 tracking-widest uppercase">DISCOVER ENGINE</span>
        <ChevronDown className="w-4 h-4 text-[#1C69D4]" />
      </motion.div>
    </div>
  );
}
