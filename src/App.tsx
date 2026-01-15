import React, { useState, useCallback } from 'react';
import Viewer from './components/Viewer';
import Controls from './components/Controls';
import MetricsPanel from './components/MetricsPanel';
import QCChecklist from './components/QCChecklist';
import ReportGenerator from './components/ReportGenerator';
import type { SimulationParams } from './utils/imageProc';
import type { MetricsResult } from './utils/metrics';
import { useDropzone } from 'react-dropzone';
import clsx from 'clsx';

const DEFAULT_PARAMS: SimulationParams = {
  kv: 70,
  ma: 100,
  time: 100,
  filter: 'none',
  brightness: 0,
  contrast: 0,
};

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [metrics, setMetrics] = useState<MetricsResult | null>(null);
  const [showReport, setShowReport] = useState(false);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, noClick: !!file });

  const handleReset = () => setParams(DEFAULT_PARAMS);
  
  const handleSnapshot = () => {
      const canvas = canvasRef.current;
      if (canvas) {
          try {
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = 'xray_snapshot.png';
            link.href = dataUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          } catch (e) {
            console.error("Snapshot failed:", e);
            alert("Failed to create snapshot. The image might be tainted.");
          }
      }
  };

  return (
    <div className="min-h-screen text-white flex items-center justify-center p-4 md:p-8">
      {showReport && (
          <ReportGenerator 
            params={params} 
            metrics={metrics} 
            onClose={() => setShowReport(false)} 
          />
      )}
      
      {/* Main Glass Card */}
      <div className="glass-panel w-full max-w-[1600px] h-[90vh] rounded-3xl flex overflow-hidden animate-fade-in shadow-2xl ring-1 ring-white/10">
        
        {/* Left Panel: Viewer */}
        <div className="flex-1 relative flex flex-col bg-canvas/30">
             {/* Header Overlay */}
             <header className="absolute top-6 left-6 z-20 pointer-events-none">
                <h1 className="text-3xl font-bold font-sans tracking-tight text-white flex items-center gap-3 drop-shadow-md">
                    <span className="text-4xl filter drop-shadow">☢️</span> 
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-300">
                        RaySim
                    </span>
                    <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/30">PRO</span>
                </h1>
                <p className="text-sm text-gray-400 font-mono mt-1 opacity-80 pl-14">High-Fidelity X-Ray Simulator</p>
             </header>

            <div 
                {...getRootProps()} 
                className={clsx(
                    "flex-1 relative flex items-center justify-center overflow-auto outline-none transition-colors",
                    !file && "cursor-pointer hover:bg-white/5"
                )}
            >
                <input {...getInputProps()} className="hidden" />
                
                {file ? (
                    <Viewer 
                        file={file} 
                        params={params} 
                        onMetricsUpdate={setMetrics}
                        canvasRef={canvasRef}
                    />
                ) : (
                    <div className="text-center p-10 border-2 border-dashed border-gray-700/50 rounded-2xl bg-black/20 hover:border-blue-500/50 transition-all group">
                        <div className="text-6xl mb-4 opacity-50 group-hover:scale-110 transition-transform duration-300">📁</div>
                        <p className="text-2xl text-gray-300 mb-2 font-light">Drop DICOM or Image file here</p>
                        <p className="text-sm text-gray-500 font-mono">or click to browse</p>
                        {isDragActive && <p className="text-blue-400 mt-4 animate-pulse">Release to load!</p>}
                    </div>
                )}
            </div>
        </div>

        {/* Right Panel: Controls & Metrics */}
        <aside className="w-[400px] bg-sidebar/80 backdrop-blur-xl border-l border-white/5 flex flex-col overflow-y-auto">
            <div className="p-6 space-y-8">
                <div>
                   <h2 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-4 font-mono">Control Panel</h2>
                   <Controls 
                       params={params} 
                       onChange={setParams} 
                       onReset={handleReset}
                       onSnapshot={handleSnapshot}
                       onShowReport={() => setShowReport(true)}
                   />
                </div>
                
                <div>
                    <h2 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-4 font-mono">Analysis</h2>
                    <div className="space-y-6">
                        <MetricsPanel metrics={metrics} />
                        <QCChecklist />
                    </div>
                </div>
                
                <div className="bg-white/5 p-5 rounded-xl border border-white/5 text-xs text-gray-400">
                    <h3 className="font-bold text-gray-300 mb-3 flex items-center gap-2">
                        <span>ℹ️</span> Guide
                    </h3>
                    <ul className="space-y-2 opacity-80">
                        <li className="flex gap-2"><span>1.</span><span>Drag & Drop a DICOM file.</span></li>
                        <li className="flex gap-2"><span>2.</span><span>Adjust k/V, mA settings.</span></li>
                        <li className="flex gap-2"><span>3.</span><span><span className="text-green-400 font-bold">Green Box</span> for Signal ROI.</span></li>
                        <li className="flex gap-2"><span>4.</span><span><span className="text-blue-400 font-bold">Blue Box</span> for Background ROI.</span></li>
                    </ul>
                </div>
            </div>
        </aside>
      </div>
    </div>
  );
}

export default App;
