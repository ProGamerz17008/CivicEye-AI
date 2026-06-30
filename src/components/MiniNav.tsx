import { motion } from 'motion/react';
import { AlertTriangle, MapPin, BarChart3, Trophy, LogIn, LogOut, ShieldCheck } from 'lucide-react';

interface MiniNavProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  isLoggedIn: boolean;
  userEmail: string | null;
  userAvatar: string;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export default function MiniNav({
  activeSection,
  setActiveSection,
  isLoggedIn,
  userEmail,
  userAvatar,
  onOpenLogin,
  onLogout
}: MiniNavProps) {
  const tabs = [
    { id: 'report', label: 'Report Issue', icon: AlertTriangle },
    { id: 'map', label: 'Active Map', icon: MapPin },
    { id: 'dashboard', label: 'Impact Dashboard', icon: BarChart3 },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  return (
    <div className="sticky top-0 z-50 w-full bg-[#140202]/85 backdrop-blur-xl border-b border-white/5 py-3 px-4 shadow-[0_4px_30px_rgba(0,0,0,0.5)] select-none">
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Brand Signifier */}
        <div className="flex items-center gap-2 cursor-pointer shrink-0" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-2.5 h-2.5 rounded-full bg-[#1C69D4]" />
          <span className="font-display font-black text-xs tracking-widest text-white uppercase hidden sm:inline-block">
            CIVICEYE v1.2
          </span>
        </div>

        {/* Dynamic Nav Tabs (Porsche-Style Tabs Slider) */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            const isActive = activeSection === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveSection(tab.id);
                  const el = document.getElementById(tab.id);
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                className={`relative flex items-center gap-1.5 px-3 py-2 rounded-sm font-display text-[9px] md:text-xs font-bold tracking-widest uppercase cursor-pointer transition-all duration-300 ${
                  isActive ? 'text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabGlow"
                    className="absolute inset-0 bg-gradient-to-r from-[#1C69D4]/15 to-[#E2231A]/10 border-b-2 border-t-0 border-[#1C69D4] rounded-sm -bottom-[13px] z-0"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                
                <IconComponent className={`w-3.5 h-3.5 relative z-10 ${isActive ? 'text-[#1C69D4]' : 'text-gray-400'}`} />
                <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Quick User Panel */}
        <div className="flex items-center gap-3 shrink-0">
          {isLoggedIn ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="text-right hidden md:block">
                <span className="font-display font-bold text-[10px] text-white block leading-none">
                  AUTH OK
                </span>
                <span className="font-mono text-[8px] text-gray-500 block truncate max-w-[120px]">
                  {userEmail}
                </span>
              </div>
              
              <div className="w-7 h-7 rounded-full border border-emerald-500/30 bg-white/5 overflow-hidden shadow-[0_0_10px_rgba(16,185,129,0.15)]">
                <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" />
              </div>

              <button
                onClick={onLogout}
                title="Disconnect telemetry session"
                className="p-1.5 rounded-sm border border-white/10 hover:border-red-500/30 text-gray-400 hover:text-red-400 cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="px-3.5 py-1.5 border border-[#1C69D4]/40 hover:border-[#1C69D4] rounded-sm bg-[#1C69D4]/5 hover:bg-[#1C69D4]/15 text-[#1C69D4] hover:text-white font-display text-[9px] md:text-xs font-black tracking-widest uppercase cursor-pointer flex items-center gap-1.5 transition-all duration-300 shadow-[0_0_10px_rgba(28,105,212,0.1)]"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>GMAIL SIGN IN</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
