declare global {
  interface Window {
    cv: any;
  }
}

export interface SimulationParams {
  kv: number;       // 40 - 150
  ma: number;       // 1 - 800
  time: number;     // ms
  filter: 'none' | 'low-pass' | 'high-pass' | 'edge-enhance';
  brightness: number; // -100 to 100
  contrast: number;   // -100 to 100
}

export const waitForOpenCV = (): Promise<void> => {
  return new Promise((resolve) => {
    if (window.cv && window.cv.Mat) {
      resolve();
    } else {
      const check = setInterval(() => {
        if (window.cv && window.cv.Mat) {
          clearInterval(check);
          resolve();
        }
      }, 100);
    }
  });
};

export const applySimulation = async (
  sourceCanvas: HTMLCanvasElement,
  destCanvas: HTMLCanvasElement,
  params: SimulationParams
) => {
  await waitForOpenCV();
  const cv = window.cv;

  // Read from source
  let src = cv.imread(sourceCanvas);
  let dst = new cv.Mat();

  // 1. Simulate kV (Contrast)
  // Higher kV = Lower Contrast (more scatter, higher penetration)
  // Lower kV = Higher Contrast (less penetration, more absorption diff)
  // We simulate this by adjusting alpha (contrast) in convertScaleAbs
  // Base contrast is 1.0. 
  // Map kV 40-150 to contrast 1.5 - 0.5 roughly
  const kvFactor = 1.5 - ((params.kv - 40) / (150 - 40)); 
  
  // 2. Simulate mA & Time (Noise)
  // Lower mAs (mA * time) = Higher Noise (Quantum Mottle)
  // We add Gaussian noise.
  const mAs = params.ma * (params.time / 1000);
  const noiseLevel = Math.max(0, 50 - Math.sqrt(mAs) * 2); // Heuristic formula

  // Apply Brightness & Contrast (User controls + kV effect)
  // alpha = contrast, beta = brightness
  // Combine user contrast with kV factor
  const userContrastFactor = 1 + (params.contrast / 100);
  const alpha = userContrastFactor * kvFactor;
  const beta = params.brightness;

  cv.convertScaleAbs(src, dst, alpha, beta);

  // Apply Noise
  if (noiseLevel > 0) {
    let noise = new cv.Mat(dst.size(), dst.type());
    let mean = new cv.Mat(1, 1, cv.CV_64F, new cv.Scalar(0));
    let stddev = new cv.Mat(1, 1, cv.CV_64F, new cv.Scalar(noiseLevel));
    cv.randn(noise, mean, stddev);
    cv.add(dst, noise, dst);
    noise.delete();
    mean.delete();
    stddev.delete();
  }

  // Apply Filters
  if (params.filter !== 'none') {
    if (params.filter === 'low-pass') {
      let ksize = new cv.Size(5, 5);
      cv.GaussianBlur(dst, dst, ksize, 0, 0, cv.BORDER_DEFAULT);
    } else if (params.filter === 'high-pass') {
      // Unsharp masking: Original + (Original - Blurred) * amount
      let blurred = new cv.Mat();
      let ksize = new cv.Size(9, 9);
      cv.GaussianBlur(dst, blurred, ksize, 0, 0, cv.BORDER_DEFAULT);
      cv.addWeighted(dst, 1.5, blurred, -0.5, 0, dst);
      blurred.delete();
    } else if (params.filter === 'edge-enhance') {
       let kernel = cv.matFromArray(3, 3, cv.CV_32F, [0, -1, 0, -1, 5, -1, 0, -1, 0]);
       cv.filter2D(dst, dst, cv.CV_8U, kernel);
    }
  }

  cv.imshow(destCanvas, dst);
  src.delete();
  dst.delete();
};
