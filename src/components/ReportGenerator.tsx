import React from 'react';
import type { SimulationParams } from '../utils/imageProc';
import type { MetricsResult } from '../utils/metrics';

interface ReportProps {
  params: SimulationParams;
  metrics: MetricsResult | null;
  onClose: () => void;
}

const ReportGenerator: React.FC<ReportProps> = ({ params, metrics, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
      <div className="bg-white text-black w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-blue-600 p-6 text-white flex justify-between items-center print:bg-blue-600">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
                <span>☢️</span> RaySim Report
            </h1>
            <p className="text-blue-100 text-sm opacity-80">Radiographic Image Quality Analysis</p>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white text-2xl print:hidden">&times;</button>
        </div>

        <div className="p-8 overflow-y-auto flex-1 font-serif print:overflow-visible">
            <div className="mb-8 border-b pb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Examination Details</h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span className="block text-gray-400 text-xs">Date</span>
                        <span className="font-semibold">{new Date().toLocaleString()}</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                     <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Technical Factors</h2>
                     <ul className="space-y-2 text-sm">
                         <li className="flex justify-between border-b border-gray-100 pb-1">
                             <span>Tube Voltage (kV)</span>
                             <span className="font-mono font-bold">{params.kv} kV</span>
                         </li>
                         <li className="flex justify-between border-b border-gray-100 pb-1">
                             <span>Tube Current (mA)</span>
                             <span className="font-mono font-bold">{params.ma} mA</span>
                         </li>
                         <li className="flex justify-between border-b border-gray-100 pb-1">
                             <span>Exposure Time</span>
                             <span className="font-mono font-bold">{params.time} ms</span>
                         </li>
                         <li className="flex justify-between border-b border-gray-100 pb-1">
                             <span>Total Exposure</span>
                             <span className="font-mono font-bold">{((params.ma * params.time) / 1000).toFixed(1)} mAs</span>
                         </li>
                         <li className="flex justify-between border-b border-gray-100 pb-1">
                             <span>Filtering</span>
                             <span className="font-mono font-bold capitalize">{params.filter}</span>
                         </li>
                     </ul>
                </div>

                <div>
                     <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Quantitative Analysis</h2>
                     {metrics ? (
                        <ul className="space-y-2 text-sm">
                            <li className="flex justify-between border-b border-gray-100 pb-1">
                                <span>Signal-to-Noise Ratio (SNR)</span>
                                <span className="font-mono font-bold text-green-600">{metrics.snr.toFixed(2)}</span>
                            </li>
                            <li className="flex justify-between border-b border-gray-100 pb-1">
                                <span>Contrast-to-Noise Ratio (CNR)</span>
                                <span className="font-mono font-bold text-blue-600">{metrics.cnr.toFixed(2)}</span>
                            </li>
                            <li className="flex justify-between border-b border-gray-100 pb-1">
                                <span>ROI Mean Signal</span>
                                <span className="font-mono font-bold">{metrics.meanRoi.toFixed(1)}</span>
                            </li>
                            <li className="flex justify-between border-b border-gray-100 pb-1">
                                <span>Background Noise (Std)</span>
                                <span className="font-mono font-bold">{metrics.stdBg.toFixed(1)}</span>
                            </li>
                        </ul>
                     ) : (
                         <p className="text-sm text-gray-400 italic">No metrics calculated.</p>
                     )}
                </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Conclusion</h3>
                <div className="h-24 border-b border-gray-300 border-dashed"></div>
                <p className="text-[10px] text-gray-400 mt-1">Instructor Signature / Comments</p>
            </div>
        </div>

        <div className="bg-gray-100 p-4 flex justify-end gap-3 print:hidden">
            <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
            <button onClick={handlePrint} className="px-6 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 text-sm font-medium flex items-center gap-2">
                <span>🖨️</span> Print / Save PDF
            </button>
        </div>
      </div>
      
      <style>{`
        @media print {
            body * {
                visibility: hidden;
            }
            .fixed, .fixed * {
                visibility: visible;
            }
            .fixed {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                height: 100%;
                background: white;
                color: black;
            }
            button {
                display: none;
            }
        }
      `}</style>
    </div>
  );
};

export default ReportGenerator;
