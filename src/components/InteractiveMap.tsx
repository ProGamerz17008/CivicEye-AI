import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Search, Filter, ShieldCheck, Heart, MessageSquare, AlertTriangle, Calendar, Award, AlertOctagon, Navigation, ArrowUpDown, BrainCircuit, FileText, Mail, Compass, Crosshair, ExternalLink, Info } from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { Issue, IssueCategory, IssueStatus } from '../types';

interface InteractiveMapProps {
  issues: Issue[];
  onUpvote: (id: string) => void;
  onConfirmIssue: (id: string, email: string) => void;
  onAddComment: (id: string, text: string) => void;
  onFlagIssue?: (id: string) => void;
  onShowNotification: (title: string, desc: string, points: number) => void;
}

export default function InteractiveMap({
  issues,
  onUpvote,
  onConfirmIssue,
  onAddComment,
  onFlagIssue,
  onShowNotification
}: InteractiveMapProps) {
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(issues[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [maxDistance, setMaxDistance] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('date_desc');
  const [newCommentText, setNewCommentText] = useState('');

  // Compute autocomplete predictive matches in real-time
  const searchSuggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return issues.filter(issue => {
      return (
        issue.title.toLowerCase().includes(q) ||
        issue.location.address.toLowerCase().includes(q) ||
        issue.category.toLowerCase().replace('_', ' ').includes(q)
      );
    }).slice(0, 5);
  }, [issues, searchQuery]);

  // User simulated coordinates
  const [userLat, setUserLat] = useState(45);
  const [userLng, setUserLng] = useState(45);
  const [isSyncingGps, setIsSyncingGps] = useState(false);

  // Google Maps Platform Integration State & Verification Checks
  const API_KEY =
    process.env.GOOGLE_MAPS_PLATFORM_KEY ||
    (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
    (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
    '';
  const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY.trim().length > 10;

  // Real San Francisco Bounding Anchor
  const BASE_SF_LAT = 37.7749;
  const BASE_SF_LNG = -122.4194;

  // Converts simulated 0-100 percentage coordinates to real GPS coordinates around SF
  const convertSimToRealCoords = (simLat: number, simLng: number) => {
    const offsetLat = (simLat - 50) * 0.0018;
    const offsetLng = (simLng - 50) * 0.0018;
    return {
      lat: BASE_SF_LAT + offsetLat,
      lng: BASE_SF_LNG + offsetLng
    };
  };

  // Viewport states for Google Maps instance
  const [mapCenter, setMapCenter] = useState({ lat: BASE_SF_LAT, lng: BASE_SF_LNG });
  const [mapZoom, setMapZoom] = useState(14);

  // Selected Issue detail lookup
  const selectedIssue = useMemo(() => {
    return issues.find(i => i.id === selectedIssueId) || null;
  }, [issues, selectedIssueId]);

  // Auto-focus and pan map to the selected issue's real coordinate when selection changes
  useEffect(() => {
    if (selectedIssue) {
      const realCoords = convertSimToRealCoords(selectedIssue.location.lat, selectedIssue.location.lng);
      setMapCenter(realCoords);
      setMapZoom(15);
    }
  }, [selectedIssueId]);

  // Relocate map focus onto the user's simulated GPS position
  const handleRelocateToUser = () => {
    const userRealCoords = convertSimToRealCoords(userLat, userLng);
    setMapCenter(userRealCoords);
    setMapZoom(15);
    onShowNotification(
      'GPS Retuning',
      `Map view centered onto your personal GPS cockpit anchor at [${userLat}°N, ${userLng}°E].`,
      15
    );
  };

  // Distance calculator helper (1 grid unit roughly equals 1.5 km)
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const dx = lat1 - lat2;
    const dy = lng1 - lng2;
    return Math.round(Math.sqrt(dx * dx + dy * dy) * 1.5);
  };

  // Filtering & Sorting Logic
  const filteredIssues = useMemo(() => {
    let result = issues.filter(issue => {
      const matchesSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            issue.location.address.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || issue.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
      
      let matchesDistance = true;
      if (maxDistance !== 'all') {
        const dist = calculateDistance(issue.location.lat, issue.location.lng, userLat, userLng);
        matchesDistance = dist <= parseInt(maxDistance);
      }

      return matchesSearch && matchesCategory && matchesStatus && matchesDistance;
    });

    // Sorting implementation
    return [...result].sort((a, b) => {
      if (sortBy === 'date_desc') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'date_asc') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === 'verifications_desc') {
        return (b.confirmedBy?.length || 0) - (a.confirmedBy?.length || 0);
      }
      if (sortBy === 'impact_desc') {
        // Combined score: (aiRating * 20) + upvotes
        const scoreA = ((a.aiRating || 3) * 20) + (a.upvotes || 0);
        const scoreB = ((b.aiRating || 3) * 20) + (b.upvotes || 0);
        return scoreB - scoreA;
      }
      return 0;
    });
  }, [issues, searchQuery, categoryFilter, statusFilter, maxDistance, sortBy, userLat, userLng]);

  // Recalibrate simulated user position
  const handleRecalibrateGps = () => {
    setIsSyncingGps(true);
    setTimeout(() => {
      const newLat = Math.floor(Math.random() * 41) + 30; // 30 - 70 range
      const newLng = Math.floor(Math.random() * 41) + 30; // 30 - 70 range
      setUserLat(newLat);
      setUserLng(newLng);
      setIsSyncingGps(false);
      onShowNotification(
        'GPS Lock Synchronized',
        `Cockpit anchored to telemetry coordinates [Lat: ${newLat}°N, Lng: ${newLng}°E].`,
        20
      );
      
      // Auto center map viewport on new simulated coordinates
      const newRealCoords = convertSimToRealCoords(newLat, newLng);
      setMapCenter(newRealCoords);
    }, 1200);
  };

  // Handle local upvote
  const handleUpvoteAction = (id: string) => {
    onUpvote(id);
    onShowNotification('Upvote Logged', 'Deviance hazard level upvoted. Priority score increased.', 15);
  };

  const handleConfirmAction = (id: string) => {
    onConfirmIssue(id, 'ishanpandit8080@gmail.com');
    onShowNotification('Deviance Verified', 'You have officially verified this issue as a local hazard. +50 Points.', 50);
  };

  const handleFlagAction = (id: string) => {
    if (onFlagIssue) {
      onFlagIssue(id);
    }
    onShowNotification(
      'Spam Flag Registered',
      'This post is flagged. Our dispatch moderators will check its authenticity.',
      5
    );
  };

  const handleCommentSubmit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    onAddComment(id, newCommentText);
    setNewCommentText('');
    onShowNotification('Telemetry Comm Logged', 'Your situational dispatch comment was registered.', 10);
  };

  const handleDownloadPDF = (issue: Issue) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      onShowNotification('Error', 'Popup blocked. Please allow popups to download reports.', 0);
      return;
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>CivicEye Anomaly Report #${issue.id}</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Arial, sans-serif;
              color: #111;
              background: #fff;
              padding: 40px;
              line-height: 1.5;
            }
            .header {
              border-bottom: 2px solid #1C69D4;
              padding-bottom: 20px;
              margin-bottom: 30px;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }
            .brand {
              font-size: 24px;
              font-weight: 900;
              text-transform: uppercase;
              letter-spacing: 2px;
              color: #111;
            }
            .brand span {
              color: #1C69D4;
            }
            .meta {
              font-family: monospace;
              font-size: 11px;
              color: #666;
              text-align: right;
            }
            .title-box {
              margin-bottom: 30px;
            }
            .title {
              font-size: 28px;
              font-weight: bold;
              text-transform: uppercase;
              margin: 0;
            }
            .status-badge {
              display: inline-block;
              padding: 5px 12px;
              font-size: 11px;
              font-weight: bold;
              text-transform: uppercase;
              color: #fff;
              border-radius: 20px;
              margin-top: 10px;
            }
            .status-reported { background-color: #E2231A; }
            .status-verified { background-color: #F59E0B; }
            .status-assigned { background-color: #0066B1; }
            .status-in_progress { background-color: #1C69D4; }
            .status-resolved { background-color: #10B981; }
            
            .grid-container {
              display: grid;
              grid-template-cols: 1fr 1fr;
              gap: 20px;
              margin-bottom: 30px;
            }
            .card {
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 20px;
              background: #f9fafb;
            }
            .card-title {
              font-size: 12px;
              font-weight: bold;
              text-transform: uppercase;
              letter-spacing: 1px;
              color: #666;
              margin-bottom: 10px;
              border-bottom: 1px solid #e5e7eb;
              padding-bottom: 5px;
            }
            .info-row {
              font-size: 14px;
              margin-bottom: 8px;
            }
            .info-row strong {
              color: #333;
            }
            .ai-box {
              background: #EFF6FF;
              border: 1px solid #BFDBFE;
              border-radius: 8px;
              padding: 20px;
              margin-bottom: 30px;
            }
            .ai-title {
              color: #1E40AF;
              font-weight: bold;
              font-size: 14px;
              margin-bottom: 10px;
              display: flex;
              align-items: center;
              gap: 5px;
            }
            .desc-box {
              margin-bottom: 30px;
            }
            .desc-title {
              font-size: 14px;
              font-weight: bold;
              text-transform: uppercase;
              border-bottom: 1px solid #eee;
              padding-bottom: 5px;
              margin-bottom: 10px;
            }
            .desc-text {
              font-size: 14px;
              color: #444;
              line-height: 1.6;
            }
            .comments-box {
              margin-top: 40px;
              border-top: 1px dashed #ccc;
              padding-top: 20px;
            }
            .comment-item {
              border-bottom: 1px solid #f3f4f6;
              padding: 10px 0;
            }
            .comment-author {
              font-weight: bold;
              font-size: 13px;
            }
            .comment-date {
              font-size: 11px;
              color: #888;
              margin-left: 10px;
            }
            .comment-text {
              font-size: 13px;
              color: #555;
              margin-top: 5px;
            }
            .footer {
              margin-top: 60px;
              border-top: 1px solid #eee;
              padding-top: 20px;
              text-align: center;
              font-family: monospace;
              font-size: 10px;
              color: #999;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="brand">CIVIC<span>EYE</span> REPORT</div>
            <div class="meta">
              CASE TELEMETRY LOG: #${issue.id}<br>
              EXPORT DATE: ${new Date().toLocaleDateString()}<br>
              GRID ENCRYPT STATUS: VERIFIED
            </div>
          </div>

          <div class="title-box">
            <h1 class="title">${issue.title}</h1>
            <span class="status-badge status-${issue.status}">${issue.status.replace('_', ' ').toUpperCase()}</span>
          </div>

          <div class="grid-container">
            <div class="card">
              <div class="card-title">LOCATION TELEMETRY</div>
              <div class="info-row"><strong>Street Address:</strong> ${issue.location.address}</div>
              <div class="info-row"><strong>Sector Coordinates:</strong> Lat: ${issue.location.lat.toFixed(4)}, Lng: ${issue.location.lng.toFixed(4)}</div>
              <div class="info-row"><strong>Grid Sector:</strong> Sector ${issue.location.lat < 50 ? '8' : '12'}</div>
              <div class="info-row"><strong>Reported On:</strong> ${new Date(issue.createdAt).toLocaleString()}</div>
            </div>

            <div class="card">
              <div class="card-title">CASE STATISTICS</div>
              <div class="info-row"><strong>Upvotes Count:</strong> ${issue.upvotes} Citizens</div>
              <div class="info-row"><strong>Sensory Verifications:</strong> ${issue.confirmedBy.length} Approved</div>
              <div class="info-row"><strong>Anomaly Flag State:</strong> ${issue.isFlagged ? 'SUSPICIOUS / DEVIANT' : 'OPTIMAL / NOMINAL'}</div>
              <div class="info-row"><strong>Primary Reporter:</strong> ${issue.reporter.name} (${issue.reporter.rank})</div>
            </div>
          </div>

          ${issue.aiRationale ? `
          <div class="ai-box">
            <div class="ai-title">🤖 AI DIAGNOSTIC DECISION MATRIX</div>
            <div class="info-row"><strong>Estimated Priority:</strong> ${issue.aiImportance || 'Medium'} Impact</div>
            <div class="info-row"><strong>Confidence Level:</strong> ${issue.aiConfidence || '90'}% Sensory Match</div>
            <div class="info-row"><strong>Severity Rating:</strong> ${issue.aiRating || '3'}/5 Rating</div>
            <p style="font-size: 13px; margin-top: 10px; color: #1E3A8A; font-style: italic;">
              "${issue.aiRationale}"
            </p>
          </div>
          ` : ''}

          <div class="desc-box">
            <div class="desc-title">Case Description Log</div>
            <div class="desc-text">${issue.description}</div>
          </div>

          ${issue.comments.length > 0 ? `
          <div class="comments-box">
            <h3 style="margin: 0 0 15px 0; font-size: 16px; text-transform: uppercase; color: #333;">Dispatch Chronicles Log</h3>
            ${issue.comments.map(c => `
              <div class="comment-item">
                <span class="comment-author">${c.author}</span>
                <span class="comment-date">${new Date(c.createdAt).toLocaleString()}</span>
                <div class="comment-text">${c.text}</div>
              </div>
            `).join('')}
          </div>
          ` : ''}

          <div class="footer">
            CONFIDENTIAL CIVICEYE DIGITAL RECORD - POWERED BY GOOGLE CLOUD AND MUNICIPAL ACTION LABS INC.
          </div>

          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    onShowNotification('Report Exported', 'A beautiful high-fidelity PDF anomaly record was downloaded.', 15);
  };

  const handleEmailReporter = (issue: Issue) => {
    const reporterEmail = (issue.reporter as any).email || 'ishanpandit8080@gmail.com';
    const subject = encodeURIComponent(`[CivicEye Dispatch] Action Telemetry Log: Case #${issue.id} - ${issue.title}`);
    const body = encodeURIComponent(
      `Hi ${issue.reporter.name},\n\nI am contacting you regarding your CivicEye report:\n` +
      `---------------------------------------\n` +
      `Case ID: #${issue.id}\n` +
      `Title: ${issue.title}\n` +
      `Location: ${issue.location.address}\n` +
      `Status: ${issue.status.toUpperCase()}\n` +
      `---------------------------------------\n\n` +
      `Thank you for helping keep our municipality safe and functional. We have updated our active situational grid map to coordinate dispatch resources.\n\n` +
      `Regards,\n` +
      `CivicEye Field Sentinel Dispatcher`
    );
    window.open(`mailto:${reporterEmail}?subject=${subject}&body=${body}`, '_blank');
    onShowNotification('Email Client Launched', `Pre-populated email submission for Case #${issue.id} initiated.`, 10);
  };

  // Helper colors based on status
  const getStatusColor = (status: IssueStatus) => {
    switch (status) {
      case 'reported': return 'bg-[#E2231A]'; // urgent/red
      case 'verified': return 'bg-amber-500'; // orange
      case 'assigned': return 'bg-[#0066B1]'; // blue
      case 'in_progress': return 'bg-[#1C69D4]'; // blue
      case 'resolved': return 'bg-emerald-500'; // green
    }
  };

  const getStatusLabel = (status: IssueStatus) => {
    return status.replace('_', ' ').toUpperCase();
  };

  return (
    <div id="map" className="w-full py-20 px-4 md:px-8 bg-[#120202] relative border-t border-white/5">
      <div className="w-full max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="mb-12 text-center lg:text-left">
          <span className="font-mono text-xs text-[#E2231A] tracking-widest uppercase block mb-2">MODULE 02 / GEOLOCATION COORDINATION</span>
          <h2 className="font-display font-black text-3xl md:text-5xl text-white tracking-tight uppercase">
            ACTIVE SITUATIONAL GRID MAP
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-[#0066B1] via-[#8B3A8B] to-[#E2231A] mt-4 mx-auto lg:mx-0" />
        </div>

        {/* Outer Panel Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left: Interactive Vector Map + Map HUD (8 Columns) */}
          <div className="lg:col-span-8 flex flex-col space-y-4">
            
            {/* Map Filter HUD Deck */}
            <div className="glass-card p-5 bg-[#1a0505]/95 rounded-xl border border-white/10 space-y-4">
              
              {/* Row 1: Search, Category, Status */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                {/* Search */}
                <div className="md:col-span-4 relative">
                  <input
                    type="text"
                    placeholder="Search grid vectors..."
                    value={searchQuery}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full glass-input pl-9 pr-3 py-2 text-xs text-white rounded-sm border border-white/10"
                  />
                  <Search className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-500" />

                  {/* Real-time Predictive Search Results */}
                  <AnimatePresence>
                    {showSuggestions && searchSuggestions.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="absolute left-0 right-0 mt-1 bg-[#1a0505] border border-white/15 rounded-sm shadow-[0_10px_25px_rgba(0,0,0,0.95)] z-50 overflow-hidden"
                      >
                        <div className="bg-[#1C69D4]/10 px-2.5 py-1 border-b border-white/5">
                          <span className="font-mono text-[8px] text-[#1C69D4] tracking-widest uppercase font-bold">PREDICTIVE SEARCH SUGGESTIONS</span>
                        </div>
                        {searchSuggestions.map((issue) => (
                          <button
                            key={issue.id}
                            type="button"
                            onMouseDown={() => {
                                setSelectedIssueId(issue.id);
                                setSearchQuery(issue.title);
                                setShowSuggestions(false);
                                onShowNotification('Vector Isolated', `Calibrated HUD coordinates onto Case #${issue.id}.`, 5);
                            }}
                            className="w-full text-left px-3 py-2 hover:bg-[#1C69D4]/15 border-b border-white/5 last:border-b-0 cursor-pointer transition-colors block"
                          >
                            <span className="font-display font-bold text-[10px] text-white block truncate">
                              {issue.title}
                            </span>
                            <div className="flex items-center justify-between text-[8px] text-gray-400 mt-0.5 font-mono uppercase">
                              <span className="truncate max-w-[120px]">{issue.location.address}</span>
                              <span className="text-[#1C69D4] font-bold">{issue.category.replace('_', ' ')}</span>
                            </div>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Category */}
                <div className="md:col-span-4 relative">
                  <div className="flex items-center gap-2">
                    <Filter className="w-3.5 h-3.5 text-[#1C69D4]" />
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="w-full bg-black/40 text-gray-400 border border-white/15 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-[#1C69D4]"
                    >
                      <option value="all">ALL DEVIANCES</option>
                      <option value="pothole">POTHOLES</option>
                      <option value="water_leak">WATER LEAKS</option>
                      <option value="broken_light">BROKEN LIGHTS</option>
                      <option value="garbage">ILLEGAL DUMPS</option>
                      <option value="other">OTHER ANOMALIES</option>
                    </select>
                  </div>
                </div>

                {/* Status */}
                <div className="md:col-span-4 relative">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-black/40 text-gray-400 border border-white/15 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-[#1C69D4]"
                  >
                    <option value="all">ALL STATUSES</option>
                    <option value="reported">REPORTED (RED)</option>
                    <option value="verified">VERIFIED (ORANGE)</option>
                    <option value="in_progress">IN PROGRESS (BLUE)</option>
                    <option value="resolved">RESOLVED (GREEN)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Distance, Sort Criteria, GPS Cockpit Anchor */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-3 border-t border-white/5">
                
                {/* Distance Filter */}
                <div className="md:col-span-4">
                  <div className="flex items-center gap-2">
                    <Navigation className="w-3.5 h-3.5 text-[#E2231A]" />
                    <select
                      value={maxDistance}
                      onChange={(e) => setMaxDistance(e.target.value)}
                      className="w-full bg-black/40 text-gray-400 border border-white/15 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-[#1C69D4]"
                    >
                      <option value="all">ANY DISTANCE FROM ME</option>
                      <option value="10">WITHIN 10 KM (CLOSEST)</option>
                      <option value="25">WITHIN 25 KM (SECTOR)</option>
                      <option value="50">WITHIN 50 KM (METROPOLIS)</option>
                    </select>
                  </div>
                </div>

                {/* Sorting Criteria */}
                <div className="md:col-span-4">
                  <div className="flex items-center gap-2">
                    <ArrowUpDown className="w-3.5 h-3.5 text-amber-500" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full bg-black/40 text-gray-400 border border-white/15 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-[#1C69D4]"
                    >
                      <option value="date_desc">DATE REPORTED (NEWEST)</option>
                      <option value="date_asc">DATE REPORTED (OLDEST)</option>
                      <option value="verifications_desc">COMMUNITY VERIFICATIONS</option>
                      <option value="impact_desc">ESTIMATED IMPACT SCORE</option>
                    </select>
                  </div>
                </div>

                {/* Simulated Geolocation Anchor */}
                <div className="md:col-span-4 flex items-center justify-between border border-white/5 bg-black/40 px-3 py-1.5 rounded-sm">
                  <div className="space-y-0.5">
                    <span className="text-[7px] font-mono text-gray-500 block uppercase">MY GPS ANCHOR</span>
                    <span className="text-[9px] font-mono font-bold text-gray-300">
                      [Lat: {userLat}°N, Lng: {userLng}°E]
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={handleRelocateToUser}
                      className="glass-button-secondary px-2 py-1 text-[8px] font-mono uppercase text-amber-400 hover:text-white flex items-center gap-0.5 cursor-pointer"
                      title="Relocate Map to My Location"
                    >
                      <Crosshair className="w-2.5 h-2.5" />
                    </button>
                    <button
                      onClick={handleRecalibrateGps}
                      disabled={isSyncingGps}
                      className="glass-button-secondary px-2.5 py-1 text-[8px] font-mono tracking-wider font-extrabold uppercase text-white hover:text-[#E2231A] cursor-pointer"
                    >
                      {isSyncingGps ? 'RE-GRIDDING...' : 'GPS AUTO'}
                    </button>
                  </div>
                </div>

              </div>

            </div>

            {/* Simulated Vector Grid Map Canvas / Real Google Maps Container */}
            <div className="relative h-[480px] bg-[#1a0505] border border-white/10 rounded-xl overflow-hidden shadow-[inset_0_0_40px_rgba(0,0,0,0.8)]">
              {hasValidKey ? (
                <APIProvider apiKey={API_KEY} version="weekly">
                  <Map
                    center={mapCenter}
                    zoom={mapZoom}
                    onCenterChanged={(ev) => setMapCenter(ev.detail.center)}
                    onZoomChanged={(ev) => setMapZoom(ev.detail.zoom)}
                    mapId="DEMO_MAP_ID"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    style={{ width: '100%', height: '100%' }}
                    gestureHandling="greedy"
                    disableDefaultUI={false}
                  >
                    {/* Markers for reported issues */}
                    {filteredIssues.map((issue) => {
                      const realCoords = convertSimToRealCoords(issue.location.lat, issue.location.lng);
                      const isSelected = selectedIssueId === issue.id;
                      const markerColor = issue.status === 'resolved' ? '#10b981' : issue.status === 'reported' ? '#E2231A' : '#f59e0b';
                      return (
                        <AdvancedMarker
                          key={issue.id}
                          position={realCoords}
                          onClick={() => setSelectedIssueId(issue.id)}
                        >
                          <Pin
                            background={markerColor}
                            borderColor="#ffffff"
                            glyphColor="#ffffff"
                            scale={isSelected ? 1.3 : 1.0}
                          />
                        </AdvancedMarker>
                      );
                    })}

                    {/* User Simulated GPS position marker */}
                    <AdvancedMarker position={convertSimToRealCoords(userLat, userLng)}>
                      <Pin background="#0066B1" borderColor="#ffffff" glyphColor="#ffffff" scale={1.1}>
                        <div className="w-1.5 h-1.5 rounded-full bg-white" />
                      </Pin>
                    </AdvancedMarker>
                  </Map>

                  {/* Real Maps HUD & Navigation Info */}
                  <div className="absolute top-4 left-4 bg-black/85 border border-white/10 px-3 py-2 rounded font-mono text-[8.5px] text-white flex flex-col gap-1 z-10 shadow-lg max-w-[210px] pointer-events-none">
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>GOOGLE MAP ACTIVE</span>
                    </div>
                    <span className="text-gray-400">Centered in San Francisco, CA. Zoom: {mapZoom}</span>
                  </div>

                  {/* Floating relocation control */}
                  <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-10">
                    <button
                      onClick={handleRelocateToUser}
                      className="w-10 h-10 bg-black/95 hover:bg-[#E2231A] text-white rounded-full flex items-center justify-center border border-white/20 hover:border-white shadow-xl transition-all duration-300 group cursor-pointer"
                      title="Relocate View to GPS Anchor"
                    >
                      <Crosshair className="w-4.5 h-4.5 text-[#E2231A] group-hover:text-white" />
                    </button>
                  </div>
                </APIProvider>
              ) : (
                <>
                  {/* Grid System Background */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:2rem_2rem]" />
                  
                  {/* Stylized Vector Roadmap Overlays (BMW cockpit display aesthetics) */}
                  <svg className="absolute inset-0 w-full h-full opacity-35" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="roadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#1C69D4" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#E2231A" stopOpacity="0.1" />
                      </linearGradient>
                    </defs>
                    {/* Simulated avenues */}
                    <path d="M 50,0 Q 150,200 400,240 T 750,480" fill="none" stroke="url(#roadGrad)" strokeWidth="6" />
                    <path d="M 0,240 C 300,100 500,380 800,240" fill="none" stroke="url(#roadGrad)" strokeWidth="4" />
                    <path d="M 200,0 L 200,480" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" strokeDasharray="5,5" />
                    <path d="M 600,0 L 600,480" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" strokeDasharray="5,5" />
                    {/* Sector labels */}
                    <text x="50" y="40" fill="rgba(255,255,255,0.15)" fontSize="10" fontFamily="monospace">SECTOR 4</text>
                    <text x="650" y="40" fill="rgba(255,255,255,0.15)" fontSize="10" fontFamily="monospace">SECTOR 12</text>
                    <text x="50" y="420" fill="rgba(255,255,255,0.15)" fontSize="10" fontFamily="monospace">SECTOR 8</text>
                    <text x="650" y="420" fill="rgba(255,255,255,0.15)" fontSize="10" fontFamily="monospace">SECTOR 9</text>
                  </svg>

                  {/* Waterway Lake Accent */}
                  <div className="absolute top-1/4 left-1/3 w-36 h-20 rounded-full bg-[#0066B1]/5 border border-[#0066B1]/15 blur-sm rotate-12 pointer-events-none" />

                  {/* Cockpit User HUD Indicator */}
                  <div className="absolute top-4 right-4 bg-black/60 border border-white/10 px-3 py-1.5 rounded font-mono text-[8px] text-emerald-400 font-bold tracking-widest uppercase flex items-center gap-1.5 shadow-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>GPS LOCK AT SECTOR {userLat < 50 ? '8' : '12'}</span>
                  </div>

                  {/* Fallback Google Maps Setup banner inside simulated map */}
                  <div className="absolute top-4 left-4 bg-[#E2231A]/10 border border-[#E2231A]/30 backdrop-blur-sm p-3 rounded-lg max-w-[280px] z-10 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-[#E2231A]" />
                      <span className="font-display font-black text-[9px] text-white uppercase tracking-wider">Unify Real Google Maps</span>
                    </div>
                    <p className="text-[8px] font-sans text-gray-300 leading-normal">
                      Provide your `GOOGLE_MAPS_PLATFORM_KEY` in the AI Studio Secrets menu to transition to dynamic satellite street maps, directions, and live geolocated pins!
                    </p>
                    <a
                      href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[8px] font-mono uppercase bg-[#E2231A] hover:bg-red-600 text-white px-2 py-1 rounded transition-colors"
                    >
                      <span>Obtain Key</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>

                  {/* Cluster indicators / Compass logo */}
                  <div className="absolute bottom-6 left-6 flex items-center gap-2 border border-white/5 bg-black/50 px-3 py-1.5 rounded font-mono text-[9px] text-gray-400">
                    <div className="w-2 h-2 rounded-full bg-[#1C69D4] animate-ping" />
                    <span>GRID CLUSTERING CALIBRATED: {filteredIssues.length} NODES MATCHED</span>
                  </div>

                  {/* Interactive Pulsing Map Pins */}
                  {filteredIssues.map((issue) => {
                    const isSelected = selectedIssueId === issue.id;
                    const markerColor = getStatusColor(issue.status);

                    return (
                      <button
                        key={issue.id}
                        onClick={() => setSelectedIssueId(issue.id)}
                        className="absolute cursor-pointer group transition-transform duration-300 hover:scale-125 z-20"
                        style={{
                          left: `${issue.location.lng}%`,
                          top: `${issue.location.lat}%`
                        }}
                      >
                        <div className="relative flex items-center justify-center">
                          {/* Ring Wave Aura */}
                          <span className={`absolute inline-flex h-8 w-8 rounded-full opacity-40 animate-ping ${markerColor}`} />
                          
                          {/* Pulsing Solid Dot */}
                          <div className={`w-3.5 h-3.5 rounded-full border border-white shadow-lg ${markerColor} relative z-10 flex items-center justify-center`}>
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>

                          {/* Tooltip on hover */}
                          <div className="absolute bottom-6 scale-0 group-hover:scale-100 transition-all duration-200 origin-bottom bg-black border border-white/10 px-2 py-1 rounded text-[9px] font-mono text-white whitespace-nowrap z-30 flex flex-col items-center">
                            <span className="font-bold">{issue.title}</span>
                            <span className="text-[7px] text-gray-400 uppercase mt-0.5">
                              {calculateDistance(issue.location.lat, issue.location.lng, userLat, userLng)} KM AWAY
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  {/* Floating relocate button fallback */}
                  <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-10">
                    <button
                      onClick={handleRelocateToUser}
                      className="w-10 h-10 bg-black/90 hover:bg-[#E2231A] text-white rounded-full flex items-center justify-center border border-white/20 hover:border-white shadow-xl transition-all duration-300 group cursor-pointer"
                      title="Relocate View to GPS Anchor"
                    >
                      <Crosshair className="w-4.5 h-4.5 text-[#E2231A] group-hover:text-white" />
                    </button>
                  </div>

                  {/* Empty state overlay */}
                  {filteredIssues.length === 0 && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center space-y-3">
                      <AlertTriangle className="w-8 h-8 text-[#E2231A]" />
                      <span className="font-display font-bold text-sm text-white">NO THREAT TELEMETRY MATCHES FILTERS</span>
                      <span className="font-mono text-[10px] text-gray-500 uppercase">CALIBRATE RADAR SPECTRUM ABOVE</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right: Detailed Inspection Panel Drawer (4 Columns) */}
          <div className="lg:col-span-4">
            <AnimatePresence mode="wait">
              {selectedIssue ? (
                <motion.div
                  key={selectedIssue.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="glass-card rounded-xl border border-white/10 h-full flex flex-col justify-between overflow-hidden relative"
                >
                  {/* Status Indicator Bar */}
                  <div className={`h-[3px] w-full ${getStatusColor(selectedIssue.status)}`} />

                  {/* Main Detail Content */}
                  <div className="p-6 overflow-y-auto max-h-[500px] no-scrollbar flex-1 space-y-6">
                    
                    {/* Header: Title, Status Tag */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-[9px] text-gray-500 uppercase tracking-widest block">
                          CASE ID: #{selectedIssue.id}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full font-mono text-[9px] text-white font-extrabold ${getStatusColor(selectedIssue.status)}`}>
                          {getStatusLabel(selectedIssue.status)}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg md:text-xl text-white tracking-tight leading-snug">
                        {selectedIssue.title}
                      </h3>
                      <div className="flex items-center justify-between text-[11px] text-gray-400">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#1C69D4]" />
                          <span>{selectedIssue.location.address}</span>
                        </div>
                        <span className="font-mono text-[10px] text-amber-500 font-bold">
                          {calculateDistance(selectedIssue.location.lat, selectedIssue.location.lng, userLat, userLng)} KM AWAY
                        </span>
                      </div>
                    </div>

                    {/* Image View */}
                    {selectedIssue.imageUrl && (
                      <div className="relative h-36 rounded-lg border border-white/5 overflow-hidden bg-black">
                        <img src={selectedIssue.imageUrl} alt={selectedIssue.title} className="w-full h-full object-cover" />
                        
                        {/* Rating Overlay badge */}
                        <div className="absolute top-2 left-2 bg-black/80 border border-white/10 px-2 py-0.5 rounded font-mono text-[8px] text-amber-400 font-bold uppercase flex items-center gap-1">
                          <Award className="w-2.5 h-2.5" />
                          <span>AI RATING: {selectedIssue.aiRating || 3}/5</span>
                        </div>

                        {selectedIssue.aiConfidence && (
                          <div className="absolute top-2 right-2 bg-black/80 border border-white/10 px-2 py-0.5 rounded font-mono text-[8px] text-[#1C69D4] font-bold">
                            AI SENSORY CAPTURE: {selectedIssue.aiConfidence}%
                          </div>
                        )}
                      </div>
                    )}

                    {/* AI Diagnostic Explanation */}
                    {(selectedIssue.aiRationale || selectedIssue.aiImportance) && (
                      <div className="p-3 bg-[#1C69D4]/5 border border-[#1C69D4]/10 rounded-lg space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <BrainCircuit className="w-3.5 h-3.5 text-[#1C69D4]" />
                          <span className="font-display text-[9px] font-black tracking-widest text-white uppercase">AI DIAGNOSTIC MATRIX</span>
                          <span className={`ml-auto px-1.5 py-0.5 rounded text-[8px] font-mono font-black ${
                            selectedIssue.aiImportance === 'High' ? 'bg-[#E2231A]/10 text-[#E2231A]' : 'bg-amber-500/10 text-amber-400'
                          }`}>
                            {selectedIssue.aiImportance || 'MEDIUM'} IMPACT
                          </span>
                        </div>
                        <p className="font-mono text-[10px] text-gray-400 italic leading-relaxed">
                          "{selectedIssue.aiRationale || 'Telemetry catalog parameters identified normal degradation benchmarks.'}"
                        </p>
                      </div>
                    )}

                    {/* Description Text */}
                    <div className="space-y-1">
                      <span className="font-mono text-[9px] text-gray-500 uppercase tracking-wider block">DESCRIPTION LOG</span>
                      <p className="font-sans text-xs text-gray-300 font-light leading-relaxed">
                        {selectedIssue.description}
                      </p>
                    </div>

                    {/* Grid Verification & Flag Mechanism */}
                    <div className="space-y-3 pt-4 border-t border-white/5">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-gray-500 uppercase">UPVOTES: {selectedIssue.upvotes}</span>
                        <span className="text-gray-500 uppercase">VERIFIED: {selectedIssue.confirmedBy.length} CITIZENS</span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          onClick={() => handleUpvoteAction(selectedIssue.id)}
                          className="glass-button-secondary py-2 rounded-sm font-display text-[8px] font-bold tracking-widest text-white uppercase cursor-pointer"
                        >
                          <div className="flex items-center justify-center gap-1">
                            <Heart className="w-3 h-3 text-[#1C69D4]" />
                            <span>UPVOTE</span>
                          </div>
                        </button>

                        <button
                          onClick={() => handleConfirmAction(selectedIssue.id)}
                          disabled={selectedIssue.confirmedBy.includes('ishanpandit8080@gmail.com')}
                          className={`py-2 rounded-sm font-display text-[8px] font-bold tracking-widest text-white uppercase cursor-pointer ${
                            selectedIssue.confirmedBy.includes('ishanpandit8080@gmail.com')
                              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 opacity-80'
                              : 'glass-button-primary'
                          }`}
                        >
                          <div className="flex items-center justify-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-white" />
                            <span>{selectedIssue.confirmedBy.includes('ishanpandit8080@gmail.com') ? 'VERIFIED ✓' : 'VERIFY'}</span>
                          </div>
                        </button>

                        <button
                          onClick={() => handleFlagAction(selectedIssue.id)}
                          disabled={selectedIssue.flaggedBy?.includes('ishanpandit8080@gmail.com') || selectedIssue.isFlagged}
                          className={`py-2 rounded-sm font-display text-[8px] font-bold tracking-widest text-white uppercase cursor-pointer border hover:bg-red-500/10 ${
                            selectedIssue.isFlagged || selectedIssue.flaggedBy?.includes('ishanpandit8080@gmail.com')
                              ? 'bg-red-500/20 border-red-500/40 text-red-400'
                              : 'bg-white/3 border-white/5 text-gray-400 hover:border-red-500/30'
                          }`}
                        >
                          <div className="flex items-center justify-center gap-1">
                            <AlertOctagon className="w-3 h-3" />
                            <span>{selectedIssue.isFlagged ? 'FLAGGED' : 'FLAG'}</span>
                          </div>
                        </button>
                      </div>

                      {/* PDF Export & Email Dispatch Console */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
                        <button
                          onClick={() => handleDownloadPDF(selectedIssue)}
                          className="flex items-center justify-center gap-1.5 py-2 px-3 border border-red-500/30 hover:border-[#E2231A] bg-[#E2231A]/5 hover:bg-[#E2231A]/15 rounded-sm font-display text-[8px] font-bold tracking-widest text-red-400 hover:text-white uppercase transition-all duration-300 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#E2231A]" />
                          <span>DOWNLOAD PDF</span>
                        </button>

                        <button
                          onClick={() => handleEmailReporter(selectedIssue)}
                          className="flex items-center justify-center gap-1.5 py-2 px-3 border border-[#1C69D4]/30 hover:border-[#1C69D4] bg-[#1C69D4]/5 hover:bg-[#1C69D4]/15 rounded-sm font-display text-[8px] font-bold tracking-widest text-[#1C69D4] hover:text-white uppercase transition-all duration-300 cursor-pointer"
                        >
                          <Mail className="w-3.5 h-3.5 text-[#1C69D4]" />
                          <span>EMAIL DISPATCH</span>
                        </button>
                      </div>

                    </div>

                    {/* Situation Comments Dispatch Log */}
                    <div className="space-y-3 pt-4 border-t border-white/5">
                      <span className="font-mono text-[9px] text-gray-500 uppercase tracking-wider block">DISPATCH CHRONICLES ({selectedIssue.comments.length})</span>
                      
                      <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1 no-scrollbar">
                        {selectedIssue.comments.map((comment) => (
                          <div key={comment.id} className="p-2.5 rounded bg-white/3 border border-white/5 space-y-1">
                            <div className="flex justify-between items-center">
                              <span className="font-display font-bold text-[9px] text-[#1C69D4]">{comment.author}</span>
                              <span className="font-mono text-[8px] text-gray-500">
                                {new Date(comment.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </span>
                            </div>
                            <p className="font-sans text-[10px] text-gray-300 font-light">{comment.text}</p>
                          </div>
                        ))}
                      </div>

                      {/* Comment Input */}
                      <form onSubmit={(e) => handleCommentSubmit(e, selectedIssue.id)} className="flex gap-1.5 pt-1">
                        <input
                          type="text"
                          placeholder="Log updates into dispatch chronicles..."
                          value={newCommentText}
                          onChange={(e) => setNewCommentText(e.target.value)}
                          className="flex-1 glass-input px-2.5 py-1.5 text-[10px] text-white rounded-sm border border-white/5"
                        />
                        <button
                          type="submit"
                          className="glass-button-secondary px-3.5 py-1.5 rounded-sm font-display text-[9px] font-black tracking-widest text-white uppercase cursor-pointer"
                        >
                          SEND
                        </button>
                      </form>
                    </div>

                  </div>

                  {/* Active Reporter Card Footer */}
                  <div className="p-4 border-t border-white/5 bg-black/40 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src={selectedIssue.reporter.avatar} alt="Reporter" className="w-6 h-6 rounded-full border border-white/10 bg-white/5" />
                      <div>
                        <span className="font-display font-bold text-[10px] text-white block leading-tight">{selectedIssue.reporter.name}</span>
                        <span className="font-mono text-[8px] text-gray-500 block">{selectedIssue.reporter.rank}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-amber-500 font-mono font-bold">
                      <Award className="w-3.5 h-3.5" />
                      <span>{selectedIssue.reporter.points} PTS</span>
                    </div>
                  </div>

                </motion.div>
              ) : (
                <div className="glass-card rounded-xl border border-white/10 p-12 text-center h-full flex flex-col items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-gray-500 mb-2" />
                  <span className="font-display font-bold text-sm text-white">SELECT GRID NODE TO INSPECT DETAILS</span>
                </div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  );
}
