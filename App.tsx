
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Terminal, 
  Activity, 
  Shield, 
  Search, 
  Upload, 
  Download, 
  Play, 
  Square,
  Filter,
  BarChart3,
  AlertTriangle,
  Settings,
  Cpu,
  RefreshCw,
  Power
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { Packet, Protocol, FlowStats, Alert } from './types';
import { generateMockPacket } from './services/mockTraffic';
import MatrixRain from './components/MatrixRain';
import PacketInspector from './components/PacketInspector';
import ThreatHunter from './components/ThreatHunter';
import { COLORS } from './constants';
import { motion, AnimatePresence } from 'framer-motion';

const App: React.FC = () => {
  const [packets, setPackets] = useState<Packet[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [activeTab, setActiveTab] = useState<'live' | 'stats' | 'hunter'>('live');
  const [selectedPacket, setSelectedPacket] = useState<Packet | null>(null);
  const [filter, setFilter] = useState('');
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isRebooting, setIsRebooting] = useState(false);
  
  const captureIntervalRef = useRef<any>(null);

  // Stats derivation
  const stats: FlowStats = React.useMemo(() => {
    const s: FlowStats = {
      totalPackets: packets.length,
      totalBytes: packets.reduce((sum, p) => sum + p.length, 0),
      protocolCounts: {
        [Protocol.TCP]: 0,
        [Protocol.UDP]: 0,
        [Protocol.ICMP]: 0,
        [Protocol.HTTP]: 0,
        [Protocol.DNS]: 0,
        [Protocol.TLS]: 0,
        [Protocol.UNKNOWN]: 0,
      },
      bandwidthHistory: []
    };

    packets.forEach(p => {
      s.protocolCounts[p.protocol] = (s.protocolCounts[p.protocol] || 0) + 1;
    });

    const buckets: Record<number, number> = {};
    packets.forEach(p => {
      const bucket = Math.floor(p.timestamp / 2000) * 2000;
      buckets[bucket] = (buckets[bucket] || 0) + p.length;
    });
    s.bandwidthHistory = Object.entries(buckets).map(([time, bytes]) => ({
      time: parseInt(time),
      bytes
    })).sort((a, b) => a.time - b.time).slice(-30);

    return s;
  }, [packets]);

  const startCapture = () => {
    if (isRebooting) return;
    setIsCapturing(true);
    captureIntervalRef.current = setInterval(() => {
      const newPacket = generateMockPacket();
      setPackets(prev => [...prev.slice(-499), newPacket]); 
      
      if (newPacket.anomalyScore > 7) {
        setAlerts(prev => [{
          id: Math.random().toString(),
          timestamp: Date.now(),
          severity: 'HIGH' as const,
          message: `Suspicious activity detected from ${newPacket.sourceIp}`,
          sourceIp: newPacket.sourceIp
        }, ...prev].slice(0, 10));
      }
    }, 800);
  };

  const stopCapture = () => {
    setIsCapturing(false);
    if (captureIntervalRef.current) clearInterval(captureIntervalRef.current);
  };

  const handleReboot = () => {
    stopCapture();
    setIsRebooting(true);
    
    // Simulate system purge
    setTimeout(() => {
      setPackets([]);
      setAlerts([]);
      setFilter('');
      setActiveTab('live');
      setSelectedPacket(null);
      
      setTimeout(() => {
        setIsRebooting(false);
      }, 1000);
    }, 1500);
  };

  useEffect(() => {
    return () => {
      if (captureIntervalRef.current) clearInterval(captureIntervalRef.current);
    };
  }, []);

  const filteredPackets = packets.filter(p => 
    p.sourceIp.includes(filter) || 
    p.destIp.includes(filter) || 
    p.protocol.toLowerCase().includes(filter.toLowerCase())
  ).reverse();

  const pieData = Object.entries(stats.protocolCounts)
    .filter(([_, count]) => count > 0)
    .map(([name, value]) => ({ name, value }));

  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={10}>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="min-h-screen bg-[#000411] text-[#00ff41] flex flex-col relative">
      <MatrixRain />
      
      {/* Reboot Overlay */}
      <AnimatePresence>
        {isRebooting && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center gap-6"
          >
            <div className="relative">
              <RefreshCw className="animate-spin text-[#00ff41]" size={64} />
              <Power className="absolute inset-0 m-auto text-[#ff0040] animate-pulse" size={24} />
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black glitch-text tracking-[0.2em]">CORE_SYSTEM_REBOOT</h2>
              <p className="text-xs opacity-60 animate-pulse font-mono">PURGING_MEMORY_BUFFERS... [OK]</p>
              <p className="text-xs opacity-60 animate-pulse font-mono" style={{ animationDelay: '200ms' }}>RESETTING_FLOW_TELEMETRY... [OK]</p>
              <p className="text-xs opacity-60 animate-pulse font-mono" style={{ animationDelay: '400ms' }}>RELOADING_FORENSIC_KERNEL... [OK]</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="border-b border-[#00ff41]/30 p-4 bg-black/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-2 border border-[#00ff41] neon-glow">
              <Terminal size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tighter glitch-text flex items-center gap-2">
                NETFLOW_ANALYZER <span className="text-[10px] bg-[#00ff41] text-black px-1 font-black">PRO v1.0</span>
              </h1>
              <p className="text-[10px] opacity-70 uppercase tracking-widest font-bold">Authenticated User: NETPHANTOM_FORENSICS</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex border border-white/10 overflow-hidden">
              <button 
                onClick={() => setActiveTab('live')}
                className={`px-4 py-2 flex items-center gap-2 text-xs transition-all ${activeTab === 'live' ? 'bg-[#00ff41] text-black' : 'hover:bg-white/5'}`}
              >
                <Activity size={14} /> LIVE_CAPTURE
              </button>
              <button 
                onClick={() => setActiveTab('stats')}
                className={`px-4 py-2 flex items-center gap-2 text-xs transition-all ${activeTab === 'stats' ? 'bg-[#00ff41] text-black' : 'hover:bg-white/5'}`}
              >
                <BarChart3 size={14} /> METRICS
              </button>
              <button 
                onClick={() => setActiveTab('hunter')}
                className={`px-4 py-2 flex items-center gap-2 text-xs transition-all ${activeTab === 'hunter' ? 'bg-[#ff0040] text-white' : 'hover:bg-white/5'}`}
              >
                <Shield size={14} /> THREAT_HUNTER
              </button>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={isCapturing ? stopCapture : startCapture}
                className={`flex items-center gap-2 px-4 py-2 border transition-all ${isCapturing ? 'bg-[#ff0040] border-[#ff0040] text-white animate-pulse' : 'bg-transparent border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41] hover:text-black'}`}
              >
                {isCapturing ? <Square size={16} /> : <Play size={16} />}
                <span className="font-bold text-xs uppercase">{isCapturing ? 'STOP' : 'RUN'}</span>
              </button>

              <button 
                onClick={handleReboot}
                title="System Reboot"
                className="p-2 border border-yellow-500/50 text-yellow-500 hover:bg-yellow-500 hover:text-black transition-all"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 border-b border-[#00ff41]/20 bg-black/40">
        <div className="p-4 border-r border-[#00ff41]/10 flex flex-col">
          <span className="text-[10px] opacity-50 uppercase tracking-widest">Global Packets</span>
          <span className="text-xl font-mono">{stats.totalPackets.toLocaleString()}</span>
        </div>
        <div className="p-4 border-r border-[#00ff41]/10 flex flex-col">
          <span className="text-[10px] opacity-50 uppercase tracking-widest">Flow Throughput</span>
          <span className="text-xl font-mono">{(stats.totalBytes / 1024 / 1024).toFixed(2)} MB</span>
        </div>
        <div className="p-4 border-r border-[#00ff41]/10 flex flex-col">
          <span className="text-[10px] opacity-50 uppercase tracking-widest">Active Alerts</span>
          <span className={`text-xl font-mono ${alerts.length > 0 ? 'text-[#ff0040]' : 'text-[#00ff41]'}`}>{alerts.length}</span>
        </div>
        <div className="p-4 flex flex-col">
          <span className="text-[10px] opacity-50 uppercase tracking-widest">Engine Status</span>
          <span className="text-xl font-mono flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isCapturing ? 'bg-[#00ff41] animate-ping' : 'bg-[#ff0040]'}`} />
            {isCapturing ? 'ON_WIRE' : 'STDBY'}
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col p-4 md:p-6 gap-6 relative z-10 overflow-hidden">
        
        {activeTab === 'live' && (
          <div className="flex-1 flex flex-col gap-6 overflow-hidden">
            <div className="h-24 bg-black/40 border border-white/10 rounded overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.bandwidthHistory}>
                  <defs>
                    <linearGradient id="colorBand" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00ff41" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00ff41" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="bytes" stroke="#00ff41" fillOpacity={1} fill="url(#colorBand)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
              <div className="absolute top-2 left-2 text-[8px] opacity-50 uppercase tracking-tighter pointer-events-none">Live Bitstream Velocity</div>
            </div>

            <div className="flex-1 flex flex-col bg-[#000411]/80 border border-[#00ff41]/30 overflow-hidden">
              <div className="p-2 border-b border-[#00ff41]/30 bg-black/60 flex items-center gap-3">
                <Search size={14} className="opacity-50" />
                <input 
                  type="text" 
                  placeholder="FILTER_WIRE_INPUT (IP, PROTO, HEX)..." 
                  className="bg-transparent border-none outline-none text-xs flex-1 placeholder:text-[#00ff41]/30"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
                <div className="flex gap-2">
                   <button className="p-1 hover:text-white transition-colors"><Filter size={14} /></button>
                   <button className="p-1 hover:text-white transition-colors" title="Import PCAP"><Upload size={14} /></button>
                   <button className="p-1 hover:text-white transition-colors" title="Export Report"><Download size={14} /></button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar font-mono text-[11px]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-[#001a0a] border-b border-[#00ff41]/30 text-[#00ff41]/60 uppercase text-[9px]">
                    <tr>
                      <th className="p-2 w-16">TIME</th>
                      <th className="p-2">SOURCE</th>
                      <th className="p-2">DESTINATION</th>
                      <th className="p-2 w-16">PROTO</th>
                      <th className="p-2 w-16">LENGTH</th>
                      <th className="p-2">INFO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPackets.map((p) => (
                      <tr 
                        key={p.id} 
                        className={`border-b border-white/5 hover:bg-[#00ff41]/10 cursor-pointer transition-colors ${p.anomalyScore > 7 ? 'text-[#ff0040]' : ''}`}
                        onClick={() => setSelectedPacket(p)}
                      >
                        <td className="p-2 opacity-50">{new Date(p.timestamp).toLocaleTimeString()}</td>
                        <td className="p-2">{p.sourceIp}:{p.sourcePort}</td>
                        <td className="p-2">{p.destIp}:{p.destPort}</td>
                        <td className="p-2 font-bold">{p.protocol}</td>
                        <td className="p-2">{p.length}</td>
                        <td className="p-2 truncate max-w-[200px]">{p.info}</td>
                      </tr>
                    ))}
                    {filteredPackets.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-12 text-center opacity-30 italic">WAITING FOR PACKETS... IDLE_STATE</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto custom-scrollbar pr-2">
            <div className="lg:col-span-2 bg-black/60 border border-white/10 p-6 rounded relative overflow-hidden">
               <div className="absolute top-0 right-0 p-2 opacity-10"><BarChart3 size={48} /></div>
               <h3 className="text-xs font-bold uppercase mb-6 tracking-widest flex items-center gap-2">
                 <Cpu size={14} /> Bandwidth Distribution Over Time
               </h3>
               <div className="h-[300px]">
                 <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={stats.bandwidthHistory}>
                     <XAxis dataKey="time" hide />
                     <YAxis stroke="#00ff41" fontSize={10} tickFormatter={(val) => `${(val / 1024).toFixed(1)}k`} />
                     <Tooltip 
                        contentStyle={{ backgroundColor: '#000411', border: '1px solid #00ff41', fontSize: '10px' }}
                        itemStyle={{ color: '#00ff41' }}
                     />
                     <Area type="step" dataKey="bytes" stroke="#00ff41" fill="#00ff41" fillOpacity={0.1} />
                   </AreaChart>
                 </ResponsiveContainer>
               </div>
            </div>

            <div className="bg-black/60 border border-white/10 p-6 rounded flex flex-col items-center">
               <h3 className="text-xs font-bold uppercase mb-6 tracking-widest self-start">Protocol Breakdown</h3>
               <div className="h-[250px] w-full">
                 <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                     <Pie
                       data={pieData}
                       cx="50%"
                       cy="50%"
                       labelLine={false}
                       label={renderCustomizedLabel}
                       outerRadius={80}
                       fill="#8884d8"
                       dataKey="value"
                     >
                       {pieData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index % Object.values(COLORS).length]} />
                       ))}
                     </Pie>
                     <Tooltip 
                        contentStyle={{ backgroundColor: '#000411', border: '1px solid #00ff41', fontSize: '10px' }}
                     />
                   </PieChart>
                 </ResponsiveContainer>
               </div>
               <div className="w-full grid grid-cols-2 gap-2 mt-4">
                  {pieData.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-2 text-[10px]">
                      <div className="w-2 h-2" style={{ backgroundColor: Object.values(COLORS)[i % Object.values(COLORS).length] }} />
                      <span className="opacity-70">{d.name}:</span>
                      <span className="font-bold">{d.value}</span>
                    </div>
                  ))}
               </div>
            </div>

            <div className="lg:col-span-3 bg-black/60 border border-white/10 p-6 rounded">
              <h3 className="text-xs font-bold uppercase mb-4 tracking-widest flex items-center gap-2 text-[#ff0040]">
                <AlertTriangle size={14} /> Critical Security Events
              </h3>
              <div className="space-y-2">
                {alerts.map(a => (
                  <div key={a.id} className="p-3 border-l-4 border-[#ff0040] bg-[#1a0005] flex justify-between items-center text-xs">
                    <div className="flex gap-4">
                      <span className="opacity-50 font-mono">{new Date(a.timestamp).toLocaleTimeString()}</span>
                      <span className="font-bold">{a.message}</span>
                    </div>
                    <span className="text-[10px] bg-[#ff0040] px-2 py-0.5 font-bold">{a.severity}</span>
                  </div>
                ))}
                {alerts.length === 0 && (
                  <div className="p-8 text-center opacity-30 italic text-xs">NO SECURITY INCIDENTS DETECTED</div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'hunter' && (
          <div className="flex-1 bg-black/40 border border-white/10 p-6 rounded overflow-y-auto custom-scrollbar">
            <ThreatHunter packets={packets} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="p-4 border-t border-[#00ff41]/20 bg-black/80 flex flex-col md:flex-row justify-between items-center text-[9px] uppercase tracking-widest opacity-60 relative z-50">
        <div className="flex items-center gap-4">
          <span>&copy; 2025 NETPHANTOM SYSTEMS</span>
          <span>S_KEY: 0x77FF11AA2233</span>
          <span>LOC: SHADOW_NODE_04</span>
        </div>
        <div className="flex items-center gap-4 mt-2 md:mt-0">
          <span className="text-[#00ff41] animate-pulse">ENCRYPTION: AES-4096 BIT ACTIVE</span>
          <span className="flex items-center gap-1"><Settings size={10} /> OP_READY</span>
        </div>
      </footer>

      {/* Modals */}
      <PacketInspector 
        packet={selectedPacket} 
        onClose={() => setSelectedPacket(null)} 
      />
    </div>
  );
};

export default App;
