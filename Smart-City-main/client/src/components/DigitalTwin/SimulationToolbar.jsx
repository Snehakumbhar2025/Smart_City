import React from 'react';
import { Flame, Construction, Waves, PartyPopper, X } from 'lucide-react';

const EVENT_TYPES = [
  { id: 'fire', label: 'Fire Outbreak', icon: Flame, color: 'text-red-500', bgColor: 'bg-red-500/20' },
  { id: 'flood', label: 'Flash Flood', icon: Waves, color: 'text-blue-500', bgColor: 'bg-blue-500/20' },
  { id: 'construction', label: 'Road Work', icon: Construction, color: 'text-orange-500', bgColor: 'bg-orange-500/20' },
  { id: 'festival', label: 'Public Festival', icon: PartyPopper, color: 'text-purple-500', bgColor: 'bg-purple-500/20' },
];

export default function SimulationToolbar({ selectedType, onSelect, onCancel }) {
  return (
    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-xl border border-slate-700 p-2 rounded-2xl shadow-2xl flex items-center gap-2 z-50">
      <div className="px-3 border-r border-slate-700 mr-2">
        <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Simulate Event</p>
      </div>
      
      {EVENT_TYPES.map((type) => {
        const Icon = type.icon;
        const isSelected = selectedType === type.id;
        
        return (
          <button
            key={type.id}
            onClick={() => onSelect(type.id)}
            className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-300 group ${
              isSelected 
                ? `${type.bgColor} scale-110 border border-${type.color.split('-')[1]}-500/50` 
                : 'hover:bg-slate-800'
            }`}
          >
            <Icon className={`w-6 h-6 mb-1 ${isSelected ? type.color : 'text-slate-400 group-hover:text-slate-200'}`} />
            <span className={`text-[10px] font-medium ${isSelected ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`}>
              {type.label}
            </span>
          </button>
        );
      })}

      <button 
        onClick={onCancel}
        className="ml-4 p-2 rounded-full hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}
