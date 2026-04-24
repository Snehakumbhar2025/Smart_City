import React, { useEffect, useState } from 'react';
import KPICards from '../components/Dashboard/KPICards';
import LiveCharts from '../components/Dashboard/LiveCharts';
import HeatmapPanel from '../components/Dashboard/HeatmapPanel';
import AlertNotifications from '../components/Dashboard/AlertNotifications';
import CesiumMapView from '../components/DigitalTwin/CesiumMapView';
import CityPulseChat from '../components/Dashboard/CityPulseChat';
import { fetchSensorData, fetchEnvironmentStatus } from '../services/api';
import useStore from '../store/useStore';
import { MessageSquare, Sparkles } from 'lucide-react';

export default function DashboardPage() {
  const setSensorData = useStore(state => state.setSensorData);
  const setEnvironment = useStore(state => state.setEnvironment);
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    // Initial fetch
    fetchSensorData().then(res => setSensorData(res.data)).catch(console.error);
    fetchEnvironmentStatus().then(res => setEnvironment(res.data)).catch(console.error);
  }, []);

  return (
    <div className="h-full flex flex-col gap-6 relative">
      <div className="w-full">
        <KPICards />
      </div>
      
      <div className="flex-1 grid grid-cols-12 gap-6 min-h-[500px]">
        {/* Main content - Map/3D */}
        <div className="col-span-8 bg-slate-800 rounded-xl overflow-hidden border border-slate-700 flex flex-col relative shadow-xl">
           <CesiumMapView />
        </div>

        {/* Sidebar - Charts & Alerts */}
        <div className="col-span-4 flex flex-col gap-6 overflow-y-auto pr-2">
           <AlertNotifications />
           <LiveCharts />
           <HeatmapPanel />
        </div>
      </div>

      {/* City Pulse AI Chat Trigger */}
      <button 
        onClick={() => setIsChatOpen(!isChatOpen)}
        className={`fixed bottom-6 right-6 p-4 rounded-2xl shadow-2xl transition-all duration-300 flex items-center gap-3 z-[101] group ${
          isChatOpen 
            ? 'bg-slate-700 text-slate-400 scale-0 opacity-0' 
            : 'bg-blue-600 text-white hover:bg-blue-500 hover:scale-105 active:scale-95'
        }`}
      >
        <div className="relative">
          <MessageSquare size={24} />
          <Sparkles className="absolute -top-2 -right-2 text-amber-300 animate-pulse" size={16} />
        </div>
        <span className="font-bold text-sm">Ask City Pulse</span>
      </button>

      {/* Chat Window */}
      {isChatOpen && (
        <CityPulseChat onClose={() => setIsChatOpen(false)} />
      )}
    </div>
  );
}
