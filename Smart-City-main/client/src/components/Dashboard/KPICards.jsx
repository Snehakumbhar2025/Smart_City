import React, { useEffect } from 'react';
import useStore from '../../store/useStore';
import { Activity, AlertTriangle, Car, Droplets, TrendingUp, TrendingDown } from 'lucide-react';
import api from '../../services/api';

export default function KPICards() {
  const sensorData = useStore(state => state.sensorData);
  const environment = useStore(state => state.environment);
  const complaints = useStore(state => state.complaints);
  const trafficData = useStore(state => state.trafficData);

  const latestSensor = sensorData.length > 0 ? sensorData[sensorData.length - 1] : { aqi: 120, waterPh: 7.2 };
  const latestTraffic = trafficData.length > 0 ? trafficData[trafficData.length - 1] : { vehicleCount: 1540 };
  const activeComplaints = complaints.filter(c => c.status !== 'RESOLVED').length;
  const predictions = useStore(state => state.predictions);
  const setPredictions = useStore(state => state.setPredictions);

  useEffect(() => {
    // Fetch forecasts every minute
    const fetchForecasts = async () => {
      try {
        const aqiRes = await api.get('/sensor-data/forecast/Z1');
        const trafficRes = await api.get('/traffic/forecast/Z1');
        setPredictions({ aqi: aqiRes.data, traffic: trafficRes.data });
      } catch (err) {
        console.error("Forecast fetch failed", err);
      }
    };
    fetchForecasts();
    const interval = setInterval(fetchForecasts, 60000);
    return () => clearInterval(interval);
  }, []);

  const cards = [
    { 
      title: "Live AQI", 
      value: environment?.overall_aqi || latestSensor.aqi, 
      icon: <Activity className="text-blue-400" size={24} />, 
      trend: "+2", 
      color: "border-blue-500",
      prediction: predictions.aqi ? { label: "Predicted", value: predictions.aqi.predicted_value, trend: predictions.aqi.trend } : null
    },
    { title: "Active Complaints", value: activeComplaints || 12, icon: <AlertTriangle className="text-amber-400" size={24} />, trend: "-1", color: "border-amber-500" },
    { 
      title: "Total Traffic", 
      value: latestTraffic.vehicleCount || 1050, 
      icon: <Car className="text-red-400" size={24} />, 
      trend: "+12%", 
      color: "border-red-500",
      prediction: predictions.traffic ? { label: "Next Hr", value: predictions.traffic.predicted_count, trend: predictions.traffic.trend } : null
    },
    { title: "Water Quality (pH)", value: environment?.water_ph || latestSensor.waterPh || 7.2, icon: <Droplets className="text-cyan-400" size={24} />, trend: "Optimal", color: "border-cyan-500" }
  ];

  return (
    <div className="grid grid-cols-4 gap-6">
      {cards.map((kpi, idx) => (
        <div key={idx} className={`bg-slate-800 p-5 rounded-xl border-l-4 ${kpi.color} shadow-lg flex items-center justify-between`}>
          <div>
            <p className="text-slate-400 text-sm font-medium">{kpi.title}</p>
            <div className="flex items-baseline gap-3">
               <h3 className="text-2xl font-bold mt-1 text-slate-100">{kpi.value}</h3>
               {kpi.prediction && (
                 <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">{kpi.prediction.label}</span>
                    <span className={`text-xs font-bold flex items-center gap-0.5 ${
                        kpi.prediction.trend === 'INCREASING' ? 'text-rose-400' : kpi.prediction.trend === 'DECREASING' ? 'text-emerald-400' : 'text-slate-400'
                    }`}>
                        {kpi.prediction.value}
                        {kpi.prediction.trend === 'INCREASING' ? <TrendingUp size={10}/> : kpi.prediction.trend === 'DECREASING' ? <TrendingDown size={10}/> : null}
                    </span>
                 </div>
               )}
            </div>
            <span className="text-xs text-slate-500 mt-1 block">{kpi.trend} vs last hour</span>
          </div>
          <div className="p-3 bg-slate-700/50 rounded-lg">
            {kpi.icon}
          </div>
        </div>
      ))}
    </div>
  );
}
