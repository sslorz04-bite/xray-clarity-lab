import React, { useEffect, useState } from 'react';
import cornerstone from 'cornerstone-core';
import cornerstoneWADOImageLoader from 'cornerstone-wado-image-loader';
import dicomParser from 'dicom-parser';
import type { SimulationParams } from '../utils/imageProc';
import { applySimulation } from '../utils/imageProc';
import { calculateMetrics } from '../utils/metrics';
import type { MetricsResult } from '../utils/metrics';

// Initialize cornerstone tools externally or in a separate init file
// For this simple viewer, we might handle mouse events manually or use a basic setup
// To keep it simple and robust without complex cornerstone-tools config, 
// we will use standard canvas events for ROI drawing on top of the simulation canvas.

interface ViewerProps {
  file: File | null;
  params: SimulationParams;
  onMetricsUpdate: (metrics: MetricsResult) => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

const Viewer: React.FC<ViewerProps> = ({ file, params, onMetricsUpdate, canvasRef }) => {
  const [_imageId, setImageId] = useState<string | null>(null);
  const [originalDicom, setOriginalDicom] = useState<cornerstone.Image | null>(null);
  const [standardImage, setStandardImage] = useState<HTMLImageElement | null>(null);
  
  // ROI State
  const [roiStart, setRoiStart] = useState<{x: number, y: number} | null>(null);
  const [roiEnd, setRoiEnd] = useState<{x: number, y: number} | null>(null);
  const [bgStart, setBgStart] = useState<{x: number, y: number} | null>(null);
  const [bgEnd, setBgEnd] = useState<{x: number, y: number} | null>(null);
  const [drawingMode, setDrawingMode] = useState<'roi' | 'bg'>('roi');

  // Initialize Cornerstone
  useEffect(() => {
    cornerstoneWADOImageLoader.external.cornerstone = cornerstone;
    cornerstoneWADOImageLoader.external.dicomParser = dicomParser;
    // Mock web worker config if needed, or rely on default
  }, []);

  // Load Image
  useEffect(() => {
    if (file) {
      setOriginalDicom(null);
      setStandardImage(null);
      setImageId(null);

      // Simple check for DICOM vs Image
      // DICOM often has .dcm extension or no extension, but let's assume if it's image/png or image/jpeg it is standard.
      if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e) => {
              const img = new Image();
              img.onload = () => {
                  setStandardImage(img);
                  renderImage(); // Trigger initial render logic
              };
              img.src = e.target?.result as string;
          };
          reader.readAsDataURL(file);
      } else {
        // Assume DICOM
        const load = async () => {
            const imageId = cornerstoneWADOImageLoader.wadouri.fileManager.add(file);
            setImageId(imageId);
            try {
            const image = await cornerstone.loadAndCacheImage(imageId);
            setOriginalDicom(image);
            renderImage();
            } catch (e) {
            console.error("Error loading image:", e);
            }
        };
        load();
      }
    }
  }, [file]);

  // Render & Simulate
  useEffect(() => {
    if ((originalDicom || standardImage) && canvasRef.current) {
        renderAndSimulate();
    }
  }, [originalDicom, standardImage, params]);

  const renderAndSimulate = async () => {
      if ((!originalDicom && !standardImage) || !canvasRef.current) return;

      // Create a temp canvas
      const tempCanvas = document.createElement('canvas');
      
      let width, height;
      if (originalDicom) {
          width = originalDicom.width;
          height = originalDicom.height;
      } else if (standardImage) {
          width = standardImage.width;
          height = standardImage.height;
      } else {
          return;
      }

      tempCanvas.width = width;
      tempCanvas.height = height;
      
      const ctx = tempCanvas.getContext('2d');
      if (!ctx) return;

      if (originalDicom) {
        const imageData = ctx.createImageData(width, height);
        const pixelData = originalDicom.getPixelData();
        
        let min = originalDicom.minPixelValue;
        let max = originalDicom.maxPixelValue;
        if (max === min) max = min + 1;

        for (let i = 0; i < pixelData.length; i++) {
            const val = pixelData[i];
            const displayVal = ((val - min) / (max - min)) * 255;
            imageData.data[i * 4] = displayVal;
            imageData.data[i * 4 + 1] = displayVal;
            imageData.data[i * 4 + 2] = displayVal;
            imageData.data[i * 4 + 3] = 255;
        }
        ctx.putImageData(imageData, 0, 0);
      } else if (standardImage) {
          // Draw standard image directly
          ctx.drawImage(standardImage, 0, 0);
      }

      // Now apply simulation using OpenCV
      await applySimulation(tempCanvas, canvasRef.current, params);
      
      // Re-calculate metrics if ROI exists
      if (roiStart && roiEnd && bgStart && bgEnd) {
          calculateCurrentMetrics();
      }
  };

  const renderImage = (_image?: cornerstone.Image) => {
      // Initial render handled by effect
  };

  const calculateCurrentMetrics = () => {
      if (!canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      
      // Helper to get pixels from rect
      const getPixels = (s: {x: number, y: number}, e: {x: number, y: number}) => {
          const x = Math.min(s.x, e.x);
          const y = Math.min(s.y, e.y);
          const w = Math.abs(e.x - s.x);
          const h = Math.abs(e.y - s.y);
          if (w === 0 || h === 0) return [];
          
          const imgData = ctx.getImageData(x, y, w, h);
          const pixels = [];
          for (let i = 0; i < imgData.data.length; i += 4) {
              // Grayscale, so R=G=B. Just take R.
              pixels.push(imgData.data[i]);
          }
          return pixels;
      };

      if (roiStart && roiEnd && bgStart && bgEnd) {
          const roiPixels = getPixels(roiStart, roiEnd);
          const bgPixels = getPixels(bgStart, bgEnd);
          const metrics = calculateMetrics(roiPixels, bgPixels);
          onMetricsUpdate(metrics);
      }
  };



  // Mouse Handlers for ROI
  const handleMouseDown = (e: React.MouseEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      if (drawingMode === 'roi') {
          setRoiStart({x, y});
          setRoiEnd({x, y});
      } else {
          setBgStart({x, y});
          setBgEnd({x, y});
      }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
      if (e.buttons !== 1) return; // Only drag
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (drawingMode === 'roi' && roiStart) {
          setRoiEnd({x, y});
      } else if (drawingMode === 'bg' && bgStart) {
          setBgEnd({x, y});
      }
  };

  const handleMouseUp = () => {
      calculateCurrentMetrics();
  };

  return (
    <div className="flex flex-col items-center justify-center bg-black min-h-[500px] relative overflow-hidden rounded-lg border border-gray-700">
      {!file && <div className="text-gray-500">Drag & Drop DICOM file here</div>}
      
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="cursor-crosshair max-w-full max-h-[80vh]"
      />

      {/* Overlay for ROI selection */}
      <div className="absolute top-4 left-4 bg-gray-900 bg-opacity-75 p-2 rounded text-xs space-y-2">
          <div className="flex items-center space-x-2">
              <input 
                type="radio" 
                checked={drawingMode === 'roi'} 
                onChange={() => setDrawingMode('roi')} 
                className="text-green-500"
              />
              <span className="text-green-400">Draw Signal ROI</span>
          </div>
          <div className="flex items-center space-x-2">
              <input 
                type="radio" 
                checked={drawingMode === 'bg'} 
                onChange={() => setDrawingMode('bg')} 
                className="text-blue-500"
              />
              <span className="text-blue-400">Draw Background ROI</span>
          </div>
      </div>

      {/* ROI Overlays (Visual only) */}
      {/* Note: In a real app we would draw these on a separate canvas layer. 
          For simplicity, we rely on the user seeing the cursor or we could add a div overlay. 
          Let's add simple div overlays for feedback. */}
      {roiStart && roiEnd && (
          <div 
            className="absolute border-2 border-green-500 pointer-events-none"
            style={{
                left: Math.min(roiStart.x, roiEnd.x),
                top: Math.min(roiStart.y, roiEnd.y),
                width: Math.abs(roiEnd.x - roiStart.x),
                height: Math.abs(roiEnd.y - roiStart.y)
            }}
          />
      )}
      {bgStart && bgEnd && (
          <div 
            className="absolute border-2 border-blue-500 pointer-events-none"
            style={{
                left: Math.min(bgStart.x, bgEnd.x),
                top: Math.min(bgStart.y, bgEnd.y),
                width: Math.abs(bgEnd.x - bgStart.x),
                height: Math.abs(bgEnd.y - bgStart.y)
            }}
          />
      )}
    </div>
  );
};

export default Viewer;
