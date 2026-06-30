import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, Shield, User, Mail, Award, Edit3, Image, RefreshCw } from 'lucide-react';

interface ProfileEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string | null;
  userAvatar: string;
  userPoints: number;
  onSave: (data: { name: string; email: string | null; avatar: string; points: number }) => void;
}

const PRESET_AVATARS = [
  { name: 'Cyber Sentinel', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ishan' },
  { name: 'Grid Warden', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Warden' },
  { name: 'Eco Patrol', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Eco' },
  { name: 'Vector Scout', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Scout' },
  { name: 'Data Pilot', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Pilot' },
];

export default function ProfileEditorModal({
  isOpen,
  onClose,
  userName,
  userEmail,
  userAvatar,
  userPoints,
  onSave
}: ProfileEditorModalProps) {
  const [name, setName] = useState(userName);
  const [email, setEmail] = useState(userEmail || '');
  const [avatar, setAvatar] = useState(userAvatar);
  const [points, setPoints] = useState(userPoints);
  const [motto, setMotto] = useState('Patrolling Section 12 with maximum precision.');

  const handlePresetSelect = (url: string) => {
    setAvatar(url);
  };

  const handleRandomize = () => {
    const randomSeed = Math.random().toString(36).substring(7);
    setAvatar(`https://api.dicebear.com/7.x/avataaars/svg?seed=${randomSeed}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name,
      email: email || null,
      avatar,
      points: Number(points)
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          
          {/* Backdrop Blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Dialog Body */}
          <motion.div
            initial={{ scale: 0.95, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 15, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative w-full max-w-lg bg-[#0E0E0E] border border-white/10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden z-10"
          >
            {/* Top Glowing Header Accent */}
            <div className="h-[3px] w-full bg-gradient-to-r from-[#1C69D4] via-[#8B3A8B] to-[#E2231A]" />

            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#1C69D4]" />
                <div>
                  <h3 className="font-display font-black text-sm text-white uppercase tracking-widest">
                    SENTINEL COCKPIT CALIBRATION
                  </h3>
                  <p className="font-mono text-[8px] text-gray-500 uppercase">
                    Configure identity matrices & points telemetry
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-sm border border-white/10 hover:border-white/30 text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              
              {/* Profile Avatar Selection Row */}
              <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-lg bg-white/3 border border-white/5">
                <div className="relative group shrink-0">
                  <div className="w-20 h-20 rounded-full border-2 border-[#1C69D4] bg-black/40 overflow-hidden relative">
                    <img src={avatar} alt="Avatar Profile" className="w-full h-full object-cover" />
                  </div>
                  <button
                    type="button"
                    onClick={handleRandomize}
                    className="absolute -bottom-1 -right-1 p-1.5 bg-[#1C69D4] text-white rounded-full hover:bg-blue-600 transition-colors cursor-pointer shadow-lg"
                    title="Generate random profile face matrix"
                  >
                    <RefreshCw className="w-3 h-3" />
                  </button>
                </div>

                <div className="flex-1 space-y-2 w-full text-center sm:text-left">
                  <span className="font-mono text-[9px] text-gray-400 uppercase tracking-wider block">
                    CHOOSE PRESET IDENTITY AVATAR
                  </span>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    {PRESET_AVATARS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => handlePresetSelect(preset.url)}
                        className={`w-8 h-8 rounded-full border bg-[#111] overflow-hidden transition-all duration-300 ${
                          avatar === preset.url ? 'border-[#1C69D4] scale-110 shadow-[0_0_10px_rgba(28,105,212,0.4)]' : 'border-white/10 hover:border-white/30'
                        }`}
                        title={preset.name}
                      >
                        <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Form Input Fields */}
              <div className="space-y-4">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="font-mono text-[9px] text-gray-500 uppercase block">Sentinel Callsign / Full Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-black/40 text-xs text-white px-3 py-2.5 pl-9 rounded border border-white/10 focus:outline-none focus:border-[#1C69D4] transition-colors"
                      placeholder="e.g. Ishan Pandit"
                    />
                    <User className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-500" />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1">
                  <label className="font-mono text-[9px] text-gray-500 uppercase block">Secure Telemetry Email (GMAIL Address)</label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-black/40 text-xs text-white px-3 py-2.5 pl-9 rounded border border-white/10 focus:outline-none focus:border-[#1C69D4] transition-colors"
                      placeholder="e.g. ishanpandit8080@gmail.com"
                    />
                    <Mail className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-500" />
                  </div>
                </div>

                {/* Custom Avatar URL input */}
                <div className="space-y-1">
                  <label className="font-mono text-[9px] text-gray-500 uppercase block">Direct Avatar Image URL</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={avatar}
                      onChange={(e) => setAvatar(e.target.value)}
                      className="w-full bg-black/40 text-xs text-white px-3 py-2.5 pl-9 rounded border border-white/10 focus:outline-none focus:border-[#1C69D4] transition-colors font-mono"
                      placeholder="Paste custom SVG or avatar URL..."
                    />
                    <Image className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-500" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Honor Points */}
                  <div className="space-y-1">
                    <label className="font-mono text-[9px] text-gray-500 uppercase block">Honor Points Matrix (XP)</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="1000000"
                        value={points}
                        onChange={(e) => setPoints(Number(e.target.value))}
                        className="w-full bg-black/40 text-xs text-white px-3 py-2.5 pl-9 rounded border border-white/10 focus:outline-none focus:border-[#1C69D4] transition-colors font-mono"
                      />
                      <Award className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-500" />
                    </div>
                  </div>

                  {/* Cockpit Motto */}
                  <div className="space-y-1">
                    <label className="font-mono text-[9px] text-gray-500 uppercase block">Cockpit Tactical Motto</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={motto}
                        onChange={(e) => setMotto(e.target.value)}
                        className="w-full bg-black/40 text-xs text-white px-3 py-2.5 pl-9 rounded border border-white/10 focus:outline-none focus:border-[#1C69D4] transition-colors italic"
                        placeholder="e.g. Sector 12 Guardian"
                      />
                      <Edit3 className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-500" />
                    </div>
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-white/5 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 border border-white/10 hover:border-white/20 rounded font-display text-[9px] font-bold tracking-widest text-gray-400 hover:text-white uppercase transition-colors cursor-pointer"
                >
                  ABORT
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#1C69D4] to-[#0066B1] text-white hover:opacity-90 rounded font-display text-[9px] font-black tracking-widest uppercase transition-opacity cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(28,105,212,0.25)]"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>APPLY EDITS</span>
                </button>
              </div>

            </form>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
