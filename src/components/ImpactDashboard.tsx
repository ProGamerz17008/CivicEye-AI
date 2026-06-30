import { motion } from 'motion/react';
import { BarChart3, TrendingUp, Users, CheckCircle, Clock, AlertCircle, Sparkles, Brain, ArrowUpRight } from 'lucide-react';
import { PREDICTIVE_INSIGHTS } from '../data';

interface ImpactDashboardProps {
  issuesCount: {
    total: number;
    resolved: number;
    pending: number;
  }
}

export default function ImpactDashboard({ issuesCount }: ImpactDashboardProps) {
  // Mock data for line chart coordinates
  const resolutionTrend = [35, 45, 60, 52, 70, 85, 98]; // monthly solved
  const maxTrend = Math.max(...resolutionTrend);
  const chartHeight = 120;
  const chartWidth = 320;

  // Custom SVG path generator for the trend line
  const points = resolutionTrend.map((val, index) => {
    const x = (index / (resolutionTrend.length - 1)) * chartWidth;
    const y = chartHeight - (val / maxTrend) * (chartHeight - 20) - 10;
    return `${x},${y}`;
  }).join(' ');

  const areaPoints = `0,${chartHeight} ${points} ${chartWidth},${chartHeight}`;

  return (
    <div id="dashboard" className="w-full py-20 px-4 md:px-8 bg-[#100101] border-t border-white/5">
      <div className="w-full max-w-7xl mx-auto">
        
        {/* Module Title */}
        <div className="mb-12 text-center lg:text-left">
          <span className="font-mono text-xs text-[#E2231A] tracking-widest uppercase block mb-2">MODULE 03 / IMPACT & TELEMETRY</span>
          <h2 className="font-display font-black text-3xl md:text-5xl text-white tracking-tight uppercase">
            IMPACT METRIC CONSOLE
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-[#0066B1] via-[#8B3A8B] to-[#E2231A] mt-4 mx-auto lg:mx-0" />
        </div>

        {/* Dynamic Stat Counters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          
          {/* Stat 1: Resolved Issues */}
          <div className="glass-card p-6 rounded-xl border border-white/10 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500" />
            <div className="flex justify-between items-start pl-2">
              <div className="space-y-1">
                <span className="font-mono text-[9px] text-gray-500 uppercase tracking-wider block">RESOLUTIONS COMPLETE</span>
                <span className="font-display font-black text-3xl text-white block">
                  {issuesCount.resolved + 142}
                </span>
                <span className="font-mono text-[10px] text-emerald-400 font-semibold block uppercase">
                  ✓ 94.2% Grid Success Rate
                </span>
              </div>
              <div className="p-3 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 group-hover:scale-110 transition-transform">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Stat 2: Active Cases */}
          <div className="glass-card p-6 rounded-xl border border-white/10 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-2 h-full bg-[#1C69D4]" />
            <div className="flex justify-between items-start pl-2">
              <div className="space-y-1">
                <span className="font-mono text-[9px] text-gray-500 uppercase tracking-wider block">ACTIVE CITIZENS</span>
                <span className="font-display font-black text-3xl text-white block">4,812</span>
                <span className="font-mono text-[10px] text-[#1C69D4] font-semibold block uppercase">
                  ▲ +14.2% This Quarter
                </span>
              </div>
              <div className="p-3 rounded-md bg-[#1C69D4]/10 border border-[#1C69D4]/20 text-[#1C69D4] group-hover:scale-110 transition-transform">
                <Users className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Stat 3: Avg Resolution Time */}
          <div className="glass-card p-6 rounded-xl border border-white/10 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-2 h-full bg-amber-500" />
            <div className="flex justify-between items-start pl-2">
              <div className="space-y-1">
                <span className="font-mono text-[9px] text-gray-500 uppercase tracking-wider block">AVG DEVIANCE LIFESPAN</span>
                <span className="font-display font-black text-3xl text-white block">18.4 Hrs</span>
                <span className="font-mono text-[10px] text-amber-500 font-semibold block uppercase">
                  ▼ -4.2 Hrs Since v1.2 Release
                </span>
              </div>
              <div className="p-3 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-500 group-hover:scale-110 transition-transform">
                <Clock className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Stat 4: Threat Backlog */}
          <div className="glass-card p-6 rounded-xl border border-white/10 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-2 h-full bg-[#E2231A]" />
            <div className="flex justify-between items-start pl-2">
              <div className="space-y-1">
                <span className="font-mono text-[9px] text-gray-500 uppercase tracking-wider block">OUTSTANDING ANOMALIES</span>
                <span className="font-display font-black text-3xl text-white block">
                  {issuesCount.pending}
                </span>
                <span className="font-mono text-[10px] text-[#E2231A] font-semibold block uppercase">
                  ● Urgent Priority Radar Active
                </span>
              </div>
              <div className="p-3 rounded-md bg-[#E2231A]/10 border border-[#E2231A]/20 text-[#E2231A] group-hover:scale-110 transition-transform">
                <AlertCircle className="w-5 h-5" />
              </div>
            </div>
          </div>

        </div>

        {/* Charts and AI Predictive Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          
          {/* Chart Section: Resolution Velocity Graph (5 cols) */}
          <div className="lg:col-span-5 glass-card p-6 rounded-xl border border-white/10 flex flex-col justify-between">
            <div className="space-y-1 mb-6">
              <span className="font-mono text-[9px] text-[#1C69D4] tracking-widest uppercase block">SENSORY TELEMETRY</span>
              <h3 className="font-display font-bold text-lg text-white uppercase tracking-tight">
                RESOLUTION VELOCITY
              </h3>
            </div>

            {/* Custom SVG Line Chart */}
            <div className="relative w-full flex items-center justify-center py-4 bg-black/30 border border-white/5 rounded-lg overflow-hidden">
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-40">
                <defs>
                  {/* Glowing line gradient */}
                  <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1C69D4" />
                    <stop offset="50%" stopColor="#8B3A8B" />
                    <stop offset="100%" stopColor="#E2231A" />
                  </linearGradient>
                  {/* Fill area gradient */}
                  <linearGradient id="areaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#1C69D4" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Grid guidelines */}
                <line x1="0" y1="20" x2={chartWidth} y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="0" y1="60" x2={chartWidth} y2="60" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="0" y1="100" x2={chartWidth} y2="100" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />

                {/* Shaded Area */}
                <polygon points={areaPoints} fill="url(#areaGrad)" />

                {/* Trend line */}
                <polyline
                  fill="none"
                  stroke="url(#lineGrad)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />

                {/* Interactive joint points with glow */}
                {resolutionTrend.map((val, idx) => {
                  const x = (idx / (resolutionTrend.length - 1)) * chartWidth;
                  const y = chartHeight - (val / maxTrend) * (chartHeight - 20) - 10;
                  return (
                    <circle
                      key={idx}
                      cx={x}
                      cy={y}
                      r="4"
                      className="fill-white stroke-[#1C69D4] stroke-[2]"
                    />
                  );
                })}
              </svg>
            </div>

            {/* Chart Legends */}
            <div className="flex justify-between items-center font-mono text-[9px] text-gray-500 pt-4 mt-2 border-t border-white/5">
              <span>DEC</span>
              <span>JAN</span>
              <span>FEB</span>
              <span>MAR</span>
              <span>APR</span>
              <span>MAY</span>
              <span>JUN</span>
            </div>
          </div>

          {/* AI Predictive Insights Cards (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div className="space-y-1 mb-6">
              <span className="font-mono text-[9px] text-[#E2231A] tracking-widest uppercase block flex items-center gap-1">
                <Brain className="w-3 h-3 text-[#E2231A]" />
                MUNICIPAL COGNITION CORE
              </span>
              <h3 className="font-display font-bold text-lg text-white uppercase tracking-tight">
                AI PREDICTIVE RISK GRID
              </h3>
            </div>

            <div className="space-y-4">
              {PREDICTIVE_INSIGHTS.map((insight) => (
                <div key={insight.id} className="glass-card p-4 rounded-xl border border-white/10 relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {/* Subtle Glow Indicator of Risk */}
                  <div className={`absolute left-0 inset-y-0 w-1 ${
                    insight.riskLevel === 'High' 
                      ? 'bg-[#E2231A]' 
                      : insight.riskLevel === 'Medium' 
                      ? 'bg-amber-500' 
                      : 'bg-emerald-500'
                  }`} />

                  <div className="space-y-1 pl-2 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-xs text-white uppercase">
                        {insight.title}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full font-mono text-[8px] font-bold ${
                        insight.riskLevel === 'High' 
                          ? 'bg-[#E2231A]/10 text-[#E2231A] border border-[#E2231A]/30' 
                          : insight.riskLevel === 'Medium' 
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' 
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      }`}>
                        RISK: {insight.riskScore}%
                      </span>
                    </div>
                    <p className="font-mono text-[10px] text-gray-400">
                      {insight.location}
                    </p>
                    <p className="font-sans text-[11px] text-gray-500 font-light">
                      {insight.potholePrediction}
                    </p>
                  </div>

                  <div className="sm:text-right flex flex-col items-start sm:items-end justify-center">
                    <span className="font-mono text-[8px] text-gray-500 uppercase block">RECOMMENDED PATROL</span>
                    <span className="font-display font-extrabold text-[10px] text-white tracking-wider flex items-center gap-1 uppercase">
                      <span>{insight.actionRequired}</span>
                      <ArrowUpRight className="w-3 h-3 text-[#1C69D4]" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
