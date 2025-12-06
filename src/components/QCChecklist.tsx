import React, { useState } from 'react';

const QC_TASKS = [
    { id: 1, text: "Verify ROI is placed on homogeneous tissue (no bone/air)", category: "Noise Measurement" },
    { id: 2, text: "Ensure Background ROI is clear of anatomy", category: "Noise Measurement" },
    { id: 3, text: "Adjust kV to visualize trabecular pattern (Contrast)", category: "Image Quality" },
    { id: 4, text: "Check for quantum mottle (Is mA too low?)", category: "Image Quality" },
    { id: 5, text: "Verify brightness/contrast settings for diagnostic review", category: "Display" },
];

const QCChecklist: React.FC = () => {
    const [checked, setChecked] = useState<number[]>([]);

    const toggle = (id: number) => {
        if (checked.includes(id)) {
            setChecked(checked.filter(c => c !== id));
        } else {
            setChecked([...checked, id]);
        }
    };

    const progress = (checked.length / QC_TASKS.length) * 100;

    return (
        <div className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-4">
            <div className="flex justify-between items-end">
                <h3 className="text-xs font-bold uppercase tracking-widest text-yellow-500">QC Protocol</h3>
                <span className="text-[10px] text-gray-400 font-mono">{Math.round(progress)}% Complete</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1 bg-yellow-900/30 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-yellow-500 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="space-y-2">
                {QC_TASKS.map(task => (
                    <label key={task.id} className="flex items-start gap-3 cursor-pointer group p-2 hover:bg-white/5 rounded-lg transition-colors">
                        <div className="relative flex items-center mt-0.5">
                            <input 
                                type="checkbox" 
                                className="peer appearance-none w-4 h-4 border border-gray-600 rounded bg-transparent checked:bg-yellow-500 checked:border-yellow-500 transition-colors"
                                checked={checked.includes(task.id)}
                                onChange={() => toggle(task.id)}
                            />
                            <svg className="absolute w-3 h-3 text-black pointer-events-none opacity-0 peer-checked:opacity-100 left-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </div>
                        <div className="flex-1">
                            <p className={`text-xs transition-colors ${checked.includes(task.id) ? 'text-gray-500 line-through' : 'text-gray-300'}`}>
                                {task.text}
                            </p>
                            <p className="text-[9px] text-gray-600 mt-0.5 uppercase tracking-wider">{task.category}</p>
                        </div>
                    </label>
                ))}
            </div>
            
            {progress === 100 && (
                 <div className="text-center p-2 bg-green-500/10 border border-green-500/20 rounded text-xs text-green-400 animate-fade-in">
                     ✅ Quality Control Passed
                 </div>
            )}
        </div>
    );
};

export default QCChecklist;
