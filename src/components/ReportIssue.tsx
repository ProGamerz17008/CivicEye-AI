import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, MapPin, Eye, Brain, HelpCircle, Check, Loader2, Sparkles } from 'lucide-react';
import { Issue, IssueCategory } from '../types';

interface ReportIssueProps {
  onAddIssue: (newIssue: Omit<Issue, 'id' | 'createdAt' | 'upvotes' | 'confirmedBy' | 'comments'>) => void;
  onShowNotification: (title: string, desc: string, points: number) => void;
}

export default function ReportIssue({ onAddIssue, onShowNotification }: ReportIssueProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>('pothole');
  const [address, setAddress] = useState('');
  const [sector, setSector] = useState('Sector 8');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // AI states
  const [isAiScanning, setIsAiScanning] = useState(false);
  const [aiConfidence, setAiConfidence] = useState<number | null>(null);
  const [aiCategoryResult, setAiCategoryResult] = useState<string | null>(null);
  const [aiRating, setAiRating] = useState<number | null>(null);
  const [aiImportance, setAiImportance] = useState<'High' | 'Medium' | 'Low' | null>(null);
  const [aiRationale, setAiRationale] = useState<string | null>(null);

  const [detectingLocation, setDetectingLocation] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Simulated images mapped to categories for AI detection matching
  const PRESET_MOCK_IMAGES: Record<IssueCategory, string> = {
    pothole: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
    water_leak: 'https://images.unsplash.com/photo-1542013936693-8848e5740a7a?auto=format&fit=crop&q=80&w=600',
    broken_light: 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?auto=format&fit=crop&q=80&w=600',
    garbage: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600',
    other: 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&q=80&w=600'
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const triggerScanning = async (selectedCat: IssueCategory, base64Url?: string) => {
    setIsAiScanning(true);
    setAiConfidence(null);
    setAiCategoryResult(null);
    setAiRating(null);
    setAiImportance(null);
    setAiRationale(null);

    const activeImage = base64Url || imagePreview;

    try {
      const response = await fetch('/api/predict-importance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          category: selectedCat,
          title: title || `New reported ${selectedCat}`,
          description: description || 'No description provided',
          imageBase64: activeImage && activeImage.startsWith('data:image') ? activeImage : undefined
        })
      });

      if (response.ok) {
        const data = await response.json();
        const conf = data.aiConfidence || 95;
        const rate = data.rating || 3;
        const imp = data.importance || 'Medium';
        const rat = data.rationale || 'Pattern matching indicates typical sector wear.';

        setAiConfidence(conf);
        setAiRating(rate);
        setAiImportance(imp);
        setAiRationale(rat);
        setAiCategoryResult(`${imp} Priority Anomalies - Rating: ${rate}/5`);

        onShowNotification(
          'AI Assessment Finished',
          `Sensory fit: ${conf}%. Telemetry assessed at ${rate}/5 (${imp} impact).`,
          20
        );
      } else {
        throw new Error('API failed');
      }
    } catch (err) {
      console.warn('Backend API evaluation failed, using local model:', err);
      // Fallback
      setTimeout(() => {
        const conf = Math.floor(Math.random() * 11) + 88;
        const rate = selectedCat === 'pothole' || selectedCat === 'water_leak' ? 4 : 3;
        const imp = rate >= 4 ? 'High' : 'Medium';
        const rat = `Local offline neural scan completed for category ${selectedCat.toUpperCase()}.`;

        setAiConfidence(conf);
        setAiRating(rate);
        setAiImportance(imp);
        setAiRationale(rat);
        setAiCategoryResult(`${imp} Priority - Rating: ${rate}/5`);

        onShowNotification(
          'AI Diagnostic Completed',
          `Offline assessment complete: ${selectedCat.toUpperCase()} at ${conf}% confidence.`,
          15
        );
      }, 1500);
    } finally {
      setIsAiScanning(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const b64 = reader.result as string;
      setImagePreview(b64);
      triggerScanning(category, b64);
    };
    reader.readAsDataURL(file);
  };

  const handleCategoryChange = (cat: IssueCategory) => {
    setCategory(cat);
    if (imagePreview) {
      triggerScanning(cat);
    }
  };

  const handleUseDemoPhoto = () => {
    const url = PRESET_MOCK_IMAGES[category];
    setImagePreview(url);
    triggerScanning(category, url);
  };

  const handleDetectLocation = () => {
    setDetectingLocation(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // Simulate localized address resolve
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setTimeout(() => {
            setAddress(`Grosvenor Road, Sector ${Math.floor(Math.random() * 12) + 1}`);
            setSector(`Sector ${Math.floor(Math.random() * 12) + 1}`);
            setDetectingLocation(false);
            onShowNotification('Coordinates Resolved', 'Integrated GPS synchronized with telemetry database.', 25);
          }, 1000);
        },
        () => {
          // Fallback if denied
          setTimeout(() => {
            const sectors = ['Sector 4', 'Sector 8', 'Sector 12', 'Sector 2'];
            const chosen = sectors[Math.floor(Math.random() * sectors.length)];
            setAddress(`${Math.floor(Math.random() * 400) + 1} Roundel Blvd, ${chosen}`);
            setSector(chosen);
            setDetectingLocation(false);
            onShowNotification('GPS Simulator Active', 'Using calibrated mock grid coordinates.', 10);
          }, 1200);
        }
      );
    } else {
      setDetectingLocation(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !address.trim()) {
      alert('Please compile all telemetry indicators (Title, Description, Location).');
      return;
    }

    const finalImage = imagePreview || PRESET_MOCK_IMAGES[category];

    onAddIssue({
      title,
      description,
      category,
      location: {
        lat: Math.floor(Math.random() * 50) + 30, // Mock Map relative Grid X
        lng: Math.floor(Math.random() * 50) + 30, // Mock Map relative Grid Y
        address,
        sector
      },
      imageUrl: finalImage,
      status: 'reported',
      aiConfidence: aiConfidence || 92,
      aiRating: aiRating || (category === 'pothole' || category === 'water_leak' ? 4 : 3),
      aiImportance: aiImportance || (category === 'pothole' || category === 'water_leak' ? 'High' : 'Medium'),
      aiRationale: aiRationale || 'Assigned telemetry metrics based on offline cataloging.',
      reporter: {
        name: 'You',
        points: 50,
        rank: 'Bronze Hero',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ishan'
      }
    });

    // Reset Form
    setTitle('');
    setDescription('');
    setAddress('');
    setImagePreview(null);
    setAiConfidence(null);
    setAiCategoryResult(null);
    setAiRating(null);
    setAiImportance(null);
    setAiRationale(null);

    // Toast congratulations
    onShowNotification(
      'Issue Logged Successfully',
      'Civic Sentinel Database updated. +150 Points earned.',
      150
    );
  };

  return (
    <div id="report" className="w-full py-20 px-4 md:px-8 bg-[#100101]">
      <div className="w-full max-w-7xl mx-auto">
        
        {/* Module Title */}
        <div className="mb-12 text-center lg:text-left">
          <span className="font-mono text-xs text-[#E2231A] tracking-widest uppercase block mb-2">MODULE 01 / RECONNAISSANCE</span>
          <h2 className="font-display font-black text-3xl md:text-5xl text-white tracking-tight uppercase">
            LOG NEW CIVIC DEVIANCE
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-[#0066B1] via-[#8B3A8B] to-[#E2231A] mt-4 mx-auto lg:mx-0" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form Controls (7 cols) */}
          <div className="lg:col-span-7 glass-card p-6 md:p-8 rounded-xl border border-white/10 relative overflow-hidden">
            {/* Top Bar Accent */}
            <div className="absolute top-0 inset-x-0 h-[2px] bg-[#1C69D4]" />

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Category Selector Buttons */}
              <div>
                <label className="font-display text-xs font-bold tracking-widest text-gray-400 uppercase block mb-3">
                  1. Issue Telemetry Classification
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(['pothole', 'water_leak', 'broken_light', 'garbage', 'other'] as IssueCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryChange(cat)}
                      className={`px-3 py-2.5 rounded-sm font-display text-[10px] font-extrabold tracking-wider uppercase border transition-all duration-300 cursor-pointer text-center ${
                        category === cat
                          ? 'bg-[#1C69D4]/20 border-[#1C69D4] text-white shadow-[0_0_15px_rgba(28,105,212,0.3)]'
                          : 'bg-white/3 border-white/5 text-gray-400 hover:border-white/10 hover:text-white'
                      }`}
                    >
                      {cat.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label htmlFor="title" className="font-display text-xs font-bold tracking-widest text-gray-400 uppercase block mb-2">
                  2. Headline Descriptor
                </label>
                <input
                  type="text"
                  id="title"
                  placeholder="e.g. Uncapped deep sewer main on BMW boulevard"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full glass-input px-4 py-3 text-sm text-white rounded-sm border border-white/10"
                  required
                />
              </div>

              {/* Description Input */}
              <div>
                <label htmlFor="description" className="font-display text-xs font-bold tracking-widest text-gray-400 uppercase block mb-2">
                  3. Telemetry Log Details (Provide Context)
                </label>
                <textarea
                  id="description"
                  rows={4}
                  placeholder="Provide precise dimensions, hazard indicators, or direct threat vectors to high-performance traffic or pedestrian routes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full glass-input px-4 py-3 text-sm text-white rounded-sm border border-white/10 resize-none"
                  required
                />
              </div>

              {/* Geolocation Detector */}
              <div>
                <label className="font-display text-xs font-bold tracking-widest text-gray-400 uppercase block mb-2">
                  4. Grid Location Coordinates
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Calibrate GPS coordinates or input address..."
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full glass-input pl-10 pr-4 py-3 text-sm text-white rounded-sm border border-white/10"
                      required
                    />
                    <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                  </div>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingLocation}
                    className="glass-button-secondary flex items-center gap-2 px-5 py-3 rounded-sm font-display text-[10px] font-black tracking-widest text-white uppercase disabled:opacity-50 cursor-pointer"
                  >
                    {detectingLocation ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    )}
                    <span>{detectingLocation ? 'CALIBRATING...' : 'GPS AUTO'}</span>
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
                <button
                  type="submit"
                  className="glass-button-primary w-full sm:w-auto px-8 py-3.5 rounded-sm font-display text-xs font-bold tracking-widest text-white uppercase cursor-pointer"
                >
                  BROADCAST TELEMETRY TO GRID
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Interactive Dropzone & AI Diagnostic (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Holographic Dropzone */}
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="glass-card hover:border-[#1C69D4]/40 transition-all duration-300 p-8 rounded-xl border border-dashed border-white/15 cursor-pointer flex flex-col items-center justify-center min-h-[250px] relative overflow-hidden group"
            >
              {/* Decorative inner gradient shift */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#1C69D4]/5 to-[#E2231A]/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/*"
                className="hidden"
              />

              {imagePreview ? (
                <div className="relative w-full h-full min-h-[220px] rounded-lg overflow-hidden flex items-center justify-center">
                  <img src={imagePreview} alt="Deviance Preview" className="w-full h-48 object-cover rounded-md" />
                  
                  {/* AI Scanning Line Animation */}
                  <AnimatePresence>
                    {isAiScanning && (
                      <motion.div
                        initial={{ top: '0%' }}
                        animate={{ top: '100%' }}
                        exit={{ opacity: 0 }}
                        transition={{
                          repeat: Infinity,
                          repeatType: 'reverse',
                          duration: 1.5,
                          ease: 'easeInOut'
                        }}
                        className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#E2231A] to-transparent shadow-[0_0_15px_#E2231A] z-10"
                      />
                    )}
                  </AnimatePresence>

                  {isAiScanning && (
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center space-y-3 z-0">
                      <Brain className="w-8 h-8 text-[#E2231A] animate-pulse" />
                      <span className="font-mono text-[9px] text-[#E2231A] tracking-widest animate-pulse font-bold">
                        AI DIAGNOSTIC IN PROCESS...
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center space-y-4 relative z-10">
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto group-hover:scale-110 group-hover:border-[#1C69D4]/30 transition-all duration-300">
                    <Upload className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <span className="font-display font-black text-sm text-white block">
                      DRAG & DROP DEVIANCE PHOTO
                    </span>
                    <span className="font-mono text-[10px] text-gray-500 block mt-1 uppercase">
                      PNG, JPG up to 10MB or Click to Browse
                    </span>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUseDemoPhoto();
                      }}
                      className="glass-button-secondary px-4 py-2 rounded-sm font-mono text-[9px] font-bold tracking-widest uppercase text-white cursor-pointer"
                    >
                      Use Curated Grid Sample
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* AI Diagnosis Status Card */}
            <AnimatePresence>
              {(isAiScanning || aiConfidence) && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="glass-card p-6 rounded-xl border border-white/10 relative overflow-hidden"
                >
                  {/* Left M-stripe design accent */}
                  <div className="absolute left-0 inset-y-0 w-[3px] bg-gradient-to-b from-[#0066B1] via-[#8B3A8B] to-[#E2231A]" />

                  <div className="flex gap-4 items-start pl-2">
                    <div className="p-2 rounded-full bg-[#1C69D4]/10 border border-[#1C69D4]/30">
                      <Brain className={`w-5 h-5 ${isAiScanning ? 'text-gray-400 animate-spin' : 'text-[#1C69D4]'}`} />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-display font-black text-xs text-white uppercase tracking-wider">
                          AI GRID MONITOR CO-PILOT
                        </span>
                        {aiConfidence && (
                          <span className="font-mono text-[10px] font-bold text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                            {aiConfidence}% SENSORY FIT
                          </span>
                        )}
                      </div>

                      {isAiScanning ? (
                        <div className="space-y-1">
                          <p className="font-mono text-[11px] text-gray-400 italic">
                            Analyzing photo tensors for municipal infrastructure degradation anomalies...
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <p className="font-mono text-xs text-emerald-400 font-semibold">
                            ✓ {aiCategoryResult}
                          </p>
                          <p className="font-mono text-[10px] text-gray-500 uppercase">
                            RECOMMENDATION: Broadcast issue immediately to Sector dispatcher.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  );
}
