import React from 'react';
import type { SimulationParams } from '../utils/imageProc';

const PRESETS: Record<string, any> = {
    chest: { kv: 110, ma: 300, time: 20, filter: 'none', brightness: 0, contrast: 0, label: "Chest (High kV)" },
    bone: { kv: 65, ma: 200, time: 50, filter: 'high-pass', brightness: 10, contrast: 20, label: "Bone (High Detail)" },
    abdomen: { kv: 80, ma: 400, time: 100, filter: 'none', brightness: 0, contrast: 5, label: "Abdomen (Soft Tissue)" },
};

interface ControlsProps {
  params: SimulationParams;
  onChange: (newParams: SimulationParams) => void;
  onReset: () => void;
  onSnapshot: () => void;
  onShowReport?: () => void;
}

const Slider = ({ label, value, min, max, onChange, unit, info }: any) => (
  <div className="group">
    <div className="flex justify-between items-center mb-2">
      <span className="text-xs font-semibold uppercase text-gray-400 tracking-wider flex items-center gap-1 group-hover:text-gray-300 transition-colors">
        {label}
        {info && (
           <div className="relative group/tooltip">
                <span className="text-gray-600 cursor-help text-[10px] border border-gray-600 rounded-full w-3 h-3 flex items-center justify-center">?</span>
                <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 p-2 bg-black/90 text-gray-300 text-[10px] rounded border border-gray-800 opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-50">
                    {info}
                </span>
           </div>
        )}
      </span>
      <span className="font-mono text-sm text-blue-300 shadow-blue-500/20 drop-shadow">{value}<span className="text-gray-600 ml-1">{unit}</span></span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer hover:bg-white/20 transition-colors [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:hover:scale-125 [&::-webkit-slider-thumb]:transition-transform"
    />
  </div>
);

const Controls: React.FC<ControlsProps> = ({ params, onChange, onReset, onSnapshot, onShowReport }) => {
  const handleChange = (key: keyof SimulationParams, value: number | string) => {
    onChange({ ...params, [key]: value });
  };

  const applyPreset = (key: string) => {
      const preset = PRESETS[key];
      if (preset) {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { label, ...p } = preset;
          onChange({ ...params, ...p });
      }
  };

  return (
    <div className="space-y-6 animate-fade-in delay-100">
      
      {/* Presets */}
      <div>
           <h3 className="text-xs text-blue-400 font-bold uppercase tracking-widest mb-3">Anatomy Presets</h3>
           <div className="grid grid-cols-3 gap-2">
               {Object.entries(PRESETS).map(([key, p]) => (
                   <button 
                    key={key}
                    onClick={() => applyPreset(key)}
                    className="bg-white/5 hover:bg-blue-600/20 border border-white/10 p-2 rounded text-[10px] text-gray-300 hover:text-white transition-all text-center"
                   >
                       {p.label.split(' ')[0]}
                   </button>
               ))}
           </div>
      </div>

      <div className="h-px bg-white/10 my-4" />

      {/* Simulation Section */}
      <div className="space-y-4">
        <h3 className="text-xs text-blue-400 font-bold uppercase tracking-widest mb-3">X-Ray Physics</h3>
        
        <Slider 
            label="Tube Voltage" 
            value={params.kv} 
            min={40} max={150} unit="kV"
            info="Higher kV = Lower Contrast, Higher Peneration"
            onChange={(v: number) => handleChange('kv', v)} 
        />
        
        <Slider 
            label="Tube Current" 
            value={params.ma} 
            min={1} max={800} unit="mA"
            onChange={(v: number) => handleChange('ma', v)} 
        />
        
        <Slider 
            label="Exposure Time" 
            value={params.time} 
            min={1} max={1000} unit="ms"
            info={`Total Exposure: ${((params.ma * params.time) / 1000).toFixed(1)} mAs`}
            onChange={(v: number) => handleChange('time', v)} 
        />
      </div>

      <div className="h-px bg-white/10 my-4" />

      {/* Image Processing Section */}
      <div className="space-y-4">
        <h3 className="text-xs text-purple-400 font-bold uppercase tracking-widest mb-3">Post-Processing</h3>
        
        <Slider 
            label="Brightness" 
            value={params.brightness} 
            min={-100} max={100} unit=""
            onChange={(v: number) => handleChange('brightness', v)} 
        />
        
        <Slider 
            label="Contrast" 
            value={params.contrast} 
            min={-100} max={100} unit=""
            onChange={(v: number) => handleChange('contrast', v)} 
        />

        <div className="space-y-2">
            <span className="text-xs font-semibold uppercase text-gray-400 tracking-wider">Kernel Filter</span>
            <div className="relative">
                <select
                value={params.filter}
                onChange={(e) => handleChange('filter', e.target.value)}
                className="w-full bg-black/40 text-white text-sm p-3 rounded-lg outline-none border border-white/10 focus:border-blue-500/50 appearance-none cursor-pointer hover:bg-black/60 transition-colors"
                >
                    <option value="none">No Filter</option>
                    <option value="low-pass">Low Pass (Smoothing)</option>
                    <option value="high-pass">High Pass (Sharpening)</option>
                    <option value="edge-enhance">Edge Enhancement</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">▼</div>
            </div>
        </div>
      </div>

      <div className="pt-6 grid grid-cols-2 gap-3">
        <button
          onClick={onReset}
          className="col-span-2 px-4 py-2 rounded-lg border border-red-500/30 text-red-400 text-xs font-bold uppercase tracking-wider hover:bg-red-500/10 active:bg-red-500/20 transition-all"
        >
          Reset All
        </button>
        <button
          onClick={onSnapshot}
          className="px-4 py-2 rounded-lg bg-gray-700 text-white text-xs font-bold uppercase tracking-wider hover:bg-gray-600 transition-all flex items-center justify-center gap-2"
        >
          <span>📸</span> PNG
        </button>
        <button
          onClick={onShowReport}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-blue-600/20 hover:bg-blue-500 active:bg-blue-700 transition-all flex items-center justify-center gap-2"
        >
          <span>📝</span> Report
        </button>
      </div>
    </div>
  );
};


export default Controls;
