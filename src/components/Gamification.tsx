import { motion } from 'motion/react';
import { Trophy, Award, Zap, CheckCircle2, ShieldAlert, Star, TrendingUp, ShieldCheck, Edit3 } from 'lucide-react';
import { LeaderboardUser, Achievement } from '../types';

interface GamificationProps {
  leaderboard: LeaderboardUser[];
  achievements: Achievement[];
  userPoints: number;
  userName: string;
  userAvatar: string;
  onOpenEditProfile: () => void;
}

export default function Gamification({ 
  leaderboard, 
  achievements, 
  userPoints,
  userName,
  userAvatar,
  onOpenEditProfile
}: GamificationProps) {
  
  // Calculate dynamic user badges and progress benchmarks
  const getUserBadge = (pts: number) => {
    if (pts >= 100000) return 'Civic Hero';
    if (pts >= 40000) return 'Platinum Legend';
    if (pts >= 15000) return 'Gold Champion';
    if (pts >= 5000) return 'Silver Sentinel';
    if (pts >= 1500) return 'Bronze Sentinel';
    return 'Grid Recruit';
  };

  const userBadge = getUserBadge(userPoints);

  const getNextTierThreshold = (pts: number) => {
    if (pts >= 100000) return 100000;
    if (pts >= 40000) return 100000; // Next is Civic Hero
    if (pts >= 15000) return 40000;  // Next is Platinum Legend
    if (pts >= 5000) return 15000;   // Next is Gold Champion
    if (pts >= 1500) return 5000;    // Next is Silver Sentinel
    return 1500;                     // Next is Bronze Sentinel
  };

  const currentTierBase = (pts: number) => {
    if (pts >= 100000) return 100000;
    if (pts >= 40000) return 40000;
    if (pts >= 15000) return 15000;
    if (pts >= 5000) return 5000;
    if (pts >= 1500) return 1500;
    return 0;
  };

  const nextThreshold = getNextTierThreshold(userPoints);
  const base = currentTierBase(userPoints);
  const pointsToNextTier = nextThreshold === userPoints ? 0 : nextThreshold - userPoints;
  const range = nextThreshold - base;
  const progress = range === 0 ? 100 : ((userPoints - base) / range) * 100;

  // Render correct icon based on achievement key
  const getAchievementIcon = (iconName: string) => {
    switch (iconName) {
      case 'Shield': return Trophy;
      case 'CheckCircle': return CheckCircle2;
      case 'Award': return Award;
      case 'Zap': return Zap;
      default: return Star;
    }
  };

  const getBadgeColor = (badgeType: string) => {
    if (badgeType === 'Civic Hero') {
      return 'text-red-400 border-red-500/50 bg-red-500/10 shadow-[0_0_15px_rgba(226,35,26,0.25)] font-black uppercase tracking-widest';
    }
    if (badgeType === 'Platinum Legend' || badgeType === 'Platinum') {
      return 'text-slate-200 border-slate-400/30 bg-slate-500/15 font-bold uppercase';
    }
    if (badgeType === 'Gold Champion' || badgeType === 'Gold') {
      return 'text-amber-400 border-amber-500/30 bg-amber-500/10 font-bold uppercase';
    }
    if (badgeType === 'Silver Sentinel' || badgeType === 'Silver') {
      return 'text-zinc-400 border-zinc-500/30 bg-zinc-500/10 uppercase';
    }
    if (badgeType === 'Bronze Sentinel' || badgeType === 'Bronze') {
      return 'text-amber-700 border-amber-800/30 bg-amber-800/10 uppercase';
    }
    return 'text-gray-500 border-gray-500/20 bg-gray-500/5 uppercase';
  };

  return (
    <div id="leaderboard" className="w-full py-20 px-4 md:px-8 bg-[#120202] border-t border-white/5">
      <div className="w-full max-w-7xl mx-auto">
        
        {/* Module Title */}
        <div className="mb-12 text-center lg:text-left">
          <span className="font-mono text-xs text-[#E2231A] tracking-widest uppercase block mb-2">MODULE 04 / SOCIAL COHESION ENGINE</span>
          <h2 className="font-display font-black text-3xl md:text-5xl text-white tracking-tight uppercase">
            CIVIC EYE HONOR CORPS
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-[#0066B1] via-[#8B3A8B] to-[#E2231A] mt-4 mx-auto lg:mx-0" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left: User Tier Tracker + Leaderboard (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* User Active Profile Card */}
            <div className="glass-card p-6 rounded-xl border border-white/10 relative overflow-hidden">
              {/* Outer Glow */}
              <div className="absolute inset-0 bg-gradient-to-tr from-[#1C69D4]/5 to-transparent pointer-events-none" />

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full border-2 border-[#1C69D4] bg-white/5 overflow-hidden flex items-center justify-center p-0.5">
                    <img src={userAvatar} alt="User Profile" className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[9px] text-[#1C69D4] tracking-widest uppercase font-bold">YOUR GRID STATION COCKPIT</span>
                      <button
                        onClick={onOpenEditProfile}
                        className="p-1 border border-white/10 hover:border-[#1C69D4] rounded bg-white/5 hover:bg-[#1C69D4]/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
                        title="Edit cockpit profile"
                      >
                        <Edit3 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <h3 className="font-display font-black text-xl text-white uppercase tracking-tight">{userName}</h3>
                    <span className={`px-2.5 py-1 rounded-full border text-[9px] font-mono font-black inline-flex items-center gap-1.5 ${getBadgeColor(userBadge)}`}>
                      <Zap className="w-3.5 h-3.5 fill-current" />
                      {userBadge} STATUS
                    </span>
                  </div>
                </div>

                <div className="sm:text-right flex flex-col justify-center">
                  <span className="font-mono text-[9px] text-gray-500 uppercase">CIVIC HONORS SCORE</span>
                  <span className="font-display font-black text-4xl text-transparent bg-clip-text bg-gradient-to-r from-white to-[#1C69D4]">
                    {userPoints.toLocaleString()}
                  </span>
                  <span className="font-mono text-[9px] text-gray-400 uppercase">Points Accumulated</span>
                </div>
              </div>

              {/* Tier Progress Bar */}
              <div className="mt-6 pt-4 border-t border-white/5 space-y-2">
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-gray-400 uppercase">NEXT TIER CALIBRATION</span>
                  <span className="text-gray-400 uppercase">
                    {pointsToNextTier > 0 ? `${pointsToNextTier.toLocaleString()} PTS REQUIRED` : 'MAXIMUM RANK ACHIEVED'}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/40 border border-white/5 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#1C69D4] to-[#E2231A]"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                  />
                </div>
              </div>
            </div>

            {/* Global Civic Leaderboard List */}
            <div className="glass-card p-6 rounded-xl border border-white/10 relative">
              <div className="space-y-1 mb-6">
                <span className="font-mono text-[9px] text-gray-500 uppercase tracking-widest block">TOP GRID PATROLS</span>
                <h4 className="font-display font-bold text-base text-white uppercase">REPORTER STANDINGS</h4>
              </div>

              <div className="space-y-3">
                {leaderboard.map((user, index) => {
                  const isUser = user.name.toLowerCase().includes('you') || user.id === 'user-current';
                  const rankBadge = getBadgeColor(user.badge);

                  return (
                    <div
                      key={user.id}
                      className={`p-3.5 rounded-lg border transition-all duration-300 flex items-center justify-between ${
                        isUser 
                          ? 'bg-[#1C69D4]/10 border-[#1C69D4]/40 shadow-[0_0_15px_rgba(28,105,212,0.15)]' 
                          : 'bg-white/3 border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Rank index */}
                        <span className={`font-mono text-xs font-bold w-5 ${
                          index === 0 ? 'text-[#E2231A]' : index === 1 ? 'text-[#1C69D4]' : 'text-gray-500'
                        }`}>
                          #{index + 1}
                        </span>

                        {/* Avatar */}
                        <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full bg-black/40 border border-white/10" />

                        {/* Name & Badge details */}
                        <div>
                          <span className="font-display font-bold text-xs text-white block">
                            {user.name} {isUser && '(YOU)'}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full border text-[8px] font-mono tracking-widest font-extrabold inline-block mt-0.5 ${rankBadge}`}>
                            {user.badge}
                          </span>
                        </div>
                      </div>

                      {/* Score metrics */}
                      <div className="text-right flex items-center gap-6">
                        <div className="hidden sm:block">
                          <span className="font-mono text-[8px] text-gray-500 block uppercase">REPORTS</span>
                          <span className="font-display font-extrabold text-xs text-white">{user.reportsCount} OK</span>
                        </div>
                        <div>
                          <span className="font-mono text-[8px] text-gray-500 block uppercase">HONOR PTS</span>
                          <span className="font-mono text-xs text-[#1C69D4] font-bold">{user.points.toLocaleString()} XP</span>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Right: Achievements / Badges Panel (5 Cols) */}
          <div className="lg:col-span-5 glass-card p-6 rounded-xl border border-white/10 flex flex-col justify-between">
            <div className="space-y-1 mb-6">
              <span className="font-mono text-[9px] text-[#E2231A] tracking-widest uppercase block">CIVIC TROPHY CABINET</span>
              <h4 className="font-display font-bold text-base text-white uppercase">ACHIEVEMENT MATRICES</h4>
            </div>

            <div className="space-y-4 flex-1">
              {achievements.map((ach) => {
                const IconComponent = getAchievementIcon(ach.icon);
                const isUnlocked = !!ach.unlockedAt;

                return (
                  <div
                    key={ach.id}
                    className={`p-4 rounded-xl border transition-all duration-300 flex gap-4 ${
                      isUnlocked 
                        ? 'bg-gradient-to-r from-emerald-500/10 to-transparent border-emerald-500/20' 
                        : 'bg-white/1 border-white/5 opacity-60'
                    }`}
                  >
                    <div className={`p-3 rounded-lg border flex items-center justify-center h-11 w-11 ${
                      isUnlocked 
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]' 
                        : 'bg-white/5 border-white/10 text-gray-500'
                    }`}>
                      <IconComponent className="w-5 h-5" />
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-display font-bold text-xs text-white uppercase block leading-none">
                          {ach.title}
                        </span>
                        <span className={`font-mono text-[8px] font-bold ${
                          isUnlocked ? 'text-emerald-400' : 'text-gray-500'
                        }`}>
                          {isUnlocked ? 'UNLOCKED' : 'LOCKED'}
                        </span>
                      </div>
                      <p className="font-sans text-[11px] text-gray-400 font-light leading-relaxed">
                        {ach.description}
                      </p>
                      
                      <div className="flex justify-between items-center pt-1">
                        <span className="font-mono text-[8px] text-gray-500 uppercase">XP REWARD</span>
                        <span className="font-mono text-[9px] text-[#1C69D4] font-extrabold uppercase">
                          +{ach.pointsAwarded.toLocaleString()} XP
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Achievement disclaimer */}
            <div className="pt-4 border-t border-white/5 mt-6 flex items-center gap-2 font-mono text-[9px] text-gray-500 uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>All unlocks synced with Municipal Identity Token ledger</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
