import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  Wifi, 
  Compass, 
  HelpCircle, 
  ExternalLink, 
  AlertTriangle, 
  CheckCircle,
  X,
  Zap,
  Check,
  Shield,
  Gauge,
  Sparkles,
  Award,
  Lock,
  FileText
} from 'lucide-react';

import Hero from './components/Hero';
import MiniNav from './components/MiniNav';
import ReportIssue from './components/ReportIssue';
import InteractiveMap from './components/InteractiveMap';
import ImpactDashboard from './components/ImpactDashboard';
import Gamification from './components/Gamification';
import LoginModal from './components/LoginModal';
import ProfileEditorModal from './components/ProfileEditorModal';

import { Issue, LeaderboardUser, Achievement } from './types';
import { INITIAL_ISSUES, INITIAL_LEADERBOARD, ACHIEVEMENTS } from './data';
import { getCachedAccessToken, listenToAuthState, googleSignOut } from './lib/googleAuth';
import { createProjectDoc } from './lib/googleDocs';

interface NotificationToast {
  id: string;
  title: string;
  desc: string;
  points: number;
}

export default function App() {
  const [issues, setIssues] = useState<Issue[]>(INITIAL_ISSUES);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>(INITIAL_LEADERBOARD);
  const [achievements, setAchievements] = useState<Achievement[]>(ACHIEVEMENTS);
  const [userPoints, setUserPoints] = useState(350);
  const [notifications, setNotifications] = useState<NotificationToast[]>([]);
  const [activeSection, setActiveSection] = useState('report');

  // Authentication states
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState('Ishan P. (You)');
  const [userAvatar, setUserAvatar] = useState('https://api.dicebear.com/7.x/avataaars/svg?seed=ishan');
  
  // Custom Profile Editor & Google Doc state
  const [isProfileEditorOpen, setIsProfileEditorOpen] = useState(false);
  const [isCompilingDoc, setIsCompilingDoc] = useState(false);
  const [generatedDocUrl, setGeneratedDocUrl] = useState<string | null>(null);

  // Auto initialize Auth state listener on boot
  useEffect(() => {
    listenToAuthState(
      (user, token) => {
        setIsLoggedIn(true);
        setUserEmail(user.email);
        setUserName(user.displayName || 'Ishan Pandit');
        setUserAvatar(user.photoURL || 'https://api.dicebear.com/7.x/avataaars/svg?seed=ishan');
        showNotification(
          'Grid Link Synced',
          `Google account [${user.email}] restored. Ready to compile documentation.`,
          50
        );
      },
      () => {
        // Normal offline operation fallback
      }
    );
  }, []);

  const navRef = useRef<HTMLDivElement>(null);

  // Monitor scroll positioning to update active navigation highlights (Porsche-style sticky MiniNav)
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;

      const reportEl = document.getElementById('report');
      const mapEl = document.getElementById('map');
      const dashboardEl = document.getElementById('dashboard');
      const leaderboardEl = document.getElementById('leaderboard');

      if (reportEl && scrollPosition >= reportEl.offsetTop && scrollPosition < (mapEl?.offsetTop || Infinity)) {
        setActiveSection('report');
      } else if (mapEl && scrollPosition >= mapEl.offsetTop && scrollPosition < (dashboardEl?.offsetTop || Infinity)) {
        setActiveSection('map');
      } else if (dashboardEl && scrollPosition >= dashboardEl.offsetTop && scrollPosition < (leaderboardEl?.offsetTop || Infinity)) {
        setActiveSection('dashboard');
      } else if (leaderboardEl && scrollPosition >= leaderboardEl.offsetTop) {
        setActiveSection('leaderboard');
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Action dispatcher: triggers gorgeous floating toasts
  const showNotification = (title: string, desc: string, points: number) => {
    const newId = Math.random().toString(36).substring(2, 9);
    setNotifications((prev) => [...prev, { id: newId, title, desc, points }]);
    
    // Add points to user total score
    setUserPoints((prev) => prev + points);

    // Auto dismiss after 4 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== newId));
    }, 4000);
  };

  // Login handler
  const handleLoginSuccess = (email: string, name: string, avatar: string) => {
    setIsLoggedIn(true);
    setUserEmail(email);
    setUserName(name);
    setUserAvatar(avatar);
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await googleSignOut();
    } catch (e) {
      console.warn('Google signout exception:', e);
    }
    setIsLoggedIn(false);
    setUserEmail(null);
    setUserName('Guest Sentinel');
    setUserAvatar('https://api.dicebear.com/7.x/avataaars/svg?seed=ishan');
    showNotification('Telemetry Closed', 'Successfully logged out of your secure cockpit session.', 0);
  };

  // Save customized cockpit profile parameters
  const handleSaveProfile = (data: { name: string; email: string | null; avatar: string; points: number }) => {
    setUserName(data.name);
    setUserEmail(data.email);
    setUserAvatar(data.avatar);
    setUserPoints(data.points);
    showNotification(
      'Identity Calibrated',
      `Tactical parameters and callsign "${data.name}" updated successfully.`,
      25
    );
  };

  // Dynamically compile & format a beautiful Project Description on Google Docs
  const handleCompileGoogleDoc = async () => {
    const token = getCachedAccessToken();
    if (!token) {
      showNotification(
        'Authentication Needed',
        'Please link your Google account to authorize compiling Google Docs.',
        0
      );
      setIsLoginOpen(true);
      return;
    }

    setIsCompilingDoc(true);
    showNotification(
      'Compiling Matrix',
      'Dynamic secure link opened. Compiling specification ledger on Google Docs...',
      0
    );

    try {
      const result = await createProjectDoc(token);
      setGeneratedDocUrl(result.url);
      
      // Instantly open the compiled Google Doc in a new tab!
      window.open(result.url, '_blank');
      
      showNotification(
        '🏆 Google Document Compiled!',
        'Prism-style corporate description has been shared viewable to all. +500 XP bonus!',
        500
      );

      // Award the document compiling achievement
      const docsAch = achievements.find(a => a.id === 'ach3');
      if (docsAch && !docsAch.unlockedAt) {
        setAchievements(prev => prev.map(a => a.id === 'ach3' ? { ...a, unlockedAt: new Date().toISOString() } : a));
      }
    } catch (err: any) {
      console.warn('Docs compilation exception:', err);
      showNotification(
        'Compilation Failed',
        'Google Document creation interrupted. Confirm Drive API is provisioned.',
        0
      );
    } finally {
      setIsCompilingDoc(false);
    }
  };

  // Add newly reported issues
  const handleAddIssue = (newIssueData: Omit<Issue, 'id' | 'createdAt' | 'upvotes' | 'confirmedBy' | 'comments'>) => {
    const newId = (issues.length + 1).toString();
    const freshIssue: Issue = {
      ...newIssueData,
      id: newId,
      createdAt: new Date().toISOString(),
      upvotes: 1,
      confirmedBy: [],
      comments: []
    };

    setIssues((prev) => [freshIssue, ...prev]);

    // Check achievement unlock for first issue report
    const achToUnlock = achievements.find(a => a.id === 'ach1');
    if (achToUnlock && !achToUnlock.unlockedAt) {
      setTimeout(() => {
        setAchievements(prev => prev.map(a => a.id === 'ach1' ? { ...a, unlockedAt: new Date().toISOString() } : a));
        showNotification(
          'Trophy Unlocked: First Responder',
          'Successfully logged your first infrastructure anomaly.',
          100
        );
      }, 1000);
    }
  };

  // Upvote issue action
  const handleUpvote = (id: string) => {
    setIssues((prev) =>
      prev.map((issue) =>
        issue.id === id ? { ...issue, upvotes: issue.upvotes + 1 } : issue
      )
    );
  };

  // Confirm/verify issue action
  const handleConfirmIssue = (id: string, userEmail: string) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id === id && !issue.confirmedBy.includes(userEmail)) {
          return {
            ...issue,
            confirmedBy: [...issue.confirmedBy, userEmail],
            status: issue.status === 'reported' ? 'verified' : issue.status
          };
        }
        return issue;
      })
    );

    // Dynamic achievement unlock check for confirmation
    const validatorAch = achievements.find(a => a.id === 'ach2');
    if (validatorAch && !validatorAch.unlockedAt) {
      setTimeout(() => {
        setAchievements(prev => prev.map(a => a.id === 'ach2' ? { ...a, unlockedAt: new Date().toISOString() } : a));
        showNotification(
          'Trophy Unlocked: Civic Validator',
          'Logged into sensory verification ledger. +250 XP earned.',
          250
        );
      }, 1200);
    }
  };

  // Flag/report issue action
  const handleFlagIssue = (id: string) => {
    setIssues((prev) =>
      prev.map((issue) => {
        if (issue.id === id) {
          const alreadyFlagged = issue.flaggedBy?.includes(userEmail || 'ishanpandit8080@gmail.com') || false;
          if (!alreadyFlagged) {
            const updatedFlaggedBy = [...(issue.flaggedBy || []), (userEmail || 'ishanpandit8080@gmail.com')];
            const updatedCount = (issue.flagsCount || 0) + 1;
            return {
              ...issue,
              flaggedBy: updatedFlaggedBy,
              flagsCount: updatedCount,
              isFlagged: updatedCount >= 2 // Flagged as suspicious if flagged multiple times
            };
          }
        }
        return issue;
      })
    );
  };

  // Add Dispatch Comments
  const handleAddComment = (id: string, text: string) => {
    const newComment = {
      id: Math.random().toString(36).substring(2, 9),
      author: isLoggedIn ? userName : 'Guest Sentinel',
      avatar: userAvatar,
      text,
      createdAt: new Date().toISOString()
    };

    setIssues((prev) =>
      prev.map((issue) =>
        issue.id === id ? { ...issue, comments: [...issue.comments, newComment] } : issue
      )
    );
  };

  // Calculate dynamic badge string based on current points
  const getUserBadgeString = (pts: number) => {
    if (pts >= 100000) return 'Civic Hero';
    if (pts >= 40000) return 'Platinum Legend';
    if (pts >= 15000) return 'Gold Champion';
    if (pts >= 5000) return 'Silver Sentinel';
    if (pts >= 1500) return 'Bronze Sentinel';
    return 'Grid Recruit';
  };

  // Sync user score metrics to Leaderboard dynamically!
  useEffect(() => {
    setLeaderboard((prev) => {
      // Find out if 'You' is already in the list
      const hasYou = prev.some(u => u.name.toLowerCase().includes('you') || u.id === 'l_you');
      
      let updatedList = prev.map((user) => {
        if (user.name.toLowerCase().includes('you') || user.id === 'l_you') {
          return {
            ...user,
            name: `${userName} (You)`,
            points: userPoints,
            avatar: userAvatar,
            badge: getUserBadgeString(userPoints)
          };
        }
        return user;
      });

      if (!hasYou) {
        // If not in leaderboard, add a dedicated record for 'You'
        updatedList.push({
          id: 'l_you',
          name: `${userName} (You)`,
          avatar: userAvatar,
          points: userPoints,
          reportsCount: issues.filter(i => i.reporter.name.toLowerCase().includes('ishan') || i.reporter.name.toLowerCase().includes('you')).length || 1,
          resolutionsCount: 0,
          badge: getUserBadgeString(userPoints)
        });
      }

      return updatedList.sort((a, b) => b.points - a.points);
    });

    // Check high level badge achievements
    const goldAch = achievements.find(a => a.id === 'ach4');
    if (goldAch && !goldAch.unlockedAt && userPoints >= 15000) {
      setAchievements(prev => prev.map(a => a.id === 'ach4' ? { ...a, unlockedAt: new Date().toISOString() } : a));
      showNotification(
        'Trophy Unlocked: Top Tier Patriot',
        'Your honors reached Gold Champion status! +1000 XP',
        1000
      );
    }

    const ultimateAch = achievements.find(a => a.id === 'ach5');
    if (ultimateAch && !ultimateAch.unlockedAt && userPoints >= 100000) {
      setAchievements(prev => prev.map(a => a.id === 'ach5' ? { ...a, unlockedAt: new Date().toISOString() } : a));
      showNotification(
        '🏆 Pinnacle Trophy: Civic Hero',
        'CONGRATULATIONS! You have attained the highest title of Civic Hero on the central ledger! +5000 XP',
        5000
      );
    }
  }, [userPoints, userName, userAvatar]);

  // Handle jump scroll to dashboard console
  const handleScrollDown = () => {
    const el = document.getElementById('report');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Computed metrics for dashboard
  const issuesCount = useMemo(() => {
    return {
      total: issues.length,
      resolved: issues.filter((i) => i.status === 'resolved').length,
      pending: issues.filter((i) => i.status !== 'resolved').length
    };
  }, [issues]);

  return (
    <div className="min-h-screen bg-[#140202] font-sans text-gray-200 antialiased overflow-x-hidden selection:bg-[#E2231A]/30 selection:text-white">
      
      {/* Cinematic Glowing Background Noise */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#E2231A] opacity-[0.06] blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#E2231A] opacity-[0.05] blur-[150px]" />
      </div>

      {/* Floating Dynamic Notification Toasts Portal */}
      <div className="fixed top-20 right-6 z-[999] flex flex-col gap-3 w-full max-w-sm px-4 sm:px-0 pointer-events-none">
        <AnimatePresence>
          {notifications.map((notif) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, x: 50, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="pointer-events-auto w-full glass-card p-4 rounded-lg border border-[#1C69D4]/40 flex gap-4 shadow-[0_10px_30px_rgba(0,0,0,0.8)] relative overflow-hidden"
            >
              <div className="absolute left-0 inset-y-0 w-1 bg-gradient-to-b from-[#1C69D4] to-[#E2231A]" />
              
              <div className="p-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 self-start">
                <Check className="w-4 h-4" />
              </div>

              <div className="flex-1 space-y-1">
                <span className="font-display font-black text-xs text-white uppercase block">
                  {notif.title}
                </span>
                <p className="font-sans text-[11px] text-gray-400 font-light leading-snug">
                  {notif.desc}
                </p>
                {notif.points > 0 && (
                  <div className="flex items-center gap-1 text-[10px] text-amber-500 font-mono font-bold pt-1">
                    <Zap className="w-3 h-3 fill-amber-500" />
                    <span>+{notif.points.toLocaleString()} XP LOADED</span>
                  </div>
                )}
              </div>

              <button
                onClick={() => setNotifications((prev) => prev.filter((n) => n.id !== notif.id))}
                className="text-gray-500 hover:text-white transition-colors cursor-pointer self-start"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Hero Module */}
      <Hero onScrollDown={handleScrollDown} />

      {/* Sticky Mini Tab Navigation bar */}
      <div ref={navRef}>
        <MiniNav 
          activeSection={activeSection} 
          setActiveSection={setActiveSection} 
          isLoggedIn={isLoggedIn}
          userEmail={userEmail}
          userAvatar={userAvatar}
          onOpenLogin={() => setIsLoginOpen(true)}
          onLogout={handleLogout}
        />
      </div>

      {/* Core Component Grid Section */}
      <main className="relative z-10 w-full">
        
        {/* Issue Reporting Form Component */}
        <ReportIssue 
          onAddIssue={handleAddIssue} 
          onShowNotification={showNotification} 
        />

        {/* Interactive Situational Map */}
        <InteractiveMap 
          issues={issues}
          onUpvote={handleUpvote}
          onConfirmIssue={handleConfirmIssue}
          onAddComment={handleAddComment}
          onFlagIssue={handleFlagIssue}
          onShowNotification={showNotification}
        />

        {/* High performance statistics visualization */}
        <ImpactDashboard issuesCount={issuesCount} />

        {/* Dynamic XP Calibration Engine Accelerator Panel (Automotive aesthetic tool) */}
        <div className="w-full py-10 px-4 md:px-8 bg-black relative border-t border-b border-white/5">
          <div className="w-full max-w-7xl mx-auto glass-card p-6 rounded-2xl border border-white/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#E2231A]/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6 relative z-10">
              <div className="space-y-1 text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start gap-1.5 text-amber-500 font-mono text-[9px] tracking-widest uppercase">
                  <Gauge className="w-4 h-4" />
                  <span>GRID SIMULATOR TESTING DECK</span>
                </div>
                <h4 className="font-display font-black text-lg text-white uppercase tracking-tight">
                  HONOR XP CORPS ACCELERATOR
                </h4>
                <p className="font-sans text-xs text-gray-400 font-light max-w-xl">
                  Test the title achievement progression system! Simulate civic patrols, sweep segments, or verify emergency telemetry to accrue XP and unlock the highest level <strong className="text-red-400">Civic Hero</strong> title badge (at 100,000 XP).
                </p>
              </div>

              {/* Accelerator Action Buttons */}
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => showNotification('Drone Patrol Dispatched', 'Automated camera drones completed full Sector 12 telemetry sweeps. +15,000 XP loaded.', 15000)}
                  className="px-5 py-3 border border-white/10 hover:border-[#1C69D4]/40 bg-white/3 hover:bg-[#1C69D4]/10 rounded-sm font-display text-[9px] font-bold tracking-widest text-white uppercase cursor-pointer transition-all duration-300"
                >
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#1C69D4]" />
                    <span>Drone Patrol (+15k XP)</span>
                  </span>
                </button>

                <button
                  onClick={() => showNotification('Validation Audit Finalized', 'Emergency council validated all outstanding structural reports. +35,000 XP awarded.', 35000)}
                  className="px-5 py-3 border border-white/10 hover:border-amber-500/40 bg-white/3 hover:bg-amber-500/10 rounded-sm font-display text-[9px] font-bold tracking-widest text-white uppercase cursor-pointer transition-all duration-300"
                >
                  <span className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-amber-400" />
                    <span>Verify Core (+35k XP)</span>
                  </span>
                </button>

                <button
                  onClick={() => showNotification('Synapse Override Initialized', 'Quantum database anchor loaded full diagnostic histories. +60,000 XP successfully credited.', 60000)}
                  className="px-5 py-3 border border-white/10 hover:border-[#E2231A]/40 bg-white/3 hover:bg-[#E2231A]/10 rounded-sm font-display text-[9px] font-bold tracking-widest text-white uppercase cursor-pointer transition-all duration-300"
                >
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-[#E2231A]" />
                    <span>Ultimate Sync (+60k XP)</span>
                  </span>
                </button>

                {/* Google Docs Project Description Compiler */}
                <button
                  onClick={handleCompileGoogleDoc}
                  disabled={isCompilingDoc}
                  className="px-5 py-3 border border-dashed border-[#1C69D4]/60 hover:border-[#1C69D4] bg-[#1C69D4]/10 hover:bg-[#1C69D4]/20 rounded-sm font-display text-[9px] font-black tracking-widest text-white uppercase cursor-pointer transition-all duration-300 disabled:opacity-50"
                >
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#1C69D4] animate-pulse" />
                    <span>{isCompilingDoc ? 'COMPILING DOC...' : 'COMPILE GOOGLE DOC (+500 XP)'}</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Gamified civic social engagement module */}
        <Gamification 
          leaderboard={leaderboard} 
          achievements={achievements} 
          userPoints={userPoints} 
          userName={userName}
          userAvatar={userAvatar}
          onOpenEditProfile={() => setIsProfileEditorOpen(true)}
        />

      </main>

      {/* Gmail Authentication Modal */}
      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)} 
        onLoginSuccess={handleLoginSuccess}
        onShowNotification={showNotification}
      />

      {/* Profile Parameters Editor Modal */}
      <ProfileEditorModal
        isOpen={isProfileEditorOpen}
        onClose={() => setIsProfileEditorOpen(false)}
        userName={userName}
        userEmail={userEmail}
        userAvatar={userAvatar}
        userPoints={userPoints}
        onSave={handleSaveProfile}
      />

      {/* Custom styled footer */}
      <footer className="bg-[#120202] border-t border-white/5 py-12 px-6 relative z-10 select-none">
        <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full border border-white/15 bg-black/60 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#0066B1] to-[#E2231A] opacity-20" />
              <ShieldAlert className="w-4 h-4 text-[#1C69D4] relative z-10" />
            </div>
            <div>
              <span className="font-display font-black text-xs tracking-widest text-white block uppercase">CivicEye</span>
              <span className="font-mono text-[8px] tracking-wider text-gray-500 uppercase">CIVIC ACTION OPERATING SYSTEM</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 font-mono text-[10px] text-gray-500">
            <a href="#hero" className="hover:text-white transition-colors">TOP VEHICLE</a>
            <a href="#report" className="hover:text-white transition-colors">REPORT TELEMETRY</a>
            <a href="#map" className="hover:text-white transition-colors">GRID RADAR</a>
            <a href="#dashboard" className="hover:text-white transition-colors">SYSTEM STATS</a>
          </div>

          <div className="text-center md:text-right font-mono text-[9px] text-gray-600 uppercase space-y-1">
            <p>© {new Date().getFullYear()} CIVICEYE MUNICIPAL ACTION LABS INC.</p>
            <p className="flex items-center justify-center md:justify-end gap-1.5 text-emerald-500 font-semibold">
              <Wifi className="w-3 h-3 animate-pulse" />
              <span>CENTRAL GRID LINK STATUS: OPTIMAL (3000)</span>
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}
