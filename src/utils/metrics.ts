
export interface MetricsResult {
  snr: number;
  cnr: number;
  meanRoi: number;
  stdRoi: number;
  meanBg: number;
  stdBg: number;
}

/**
 * Calculates the mean and standard deviation of an array of pixel values.
 * @param pixels Array of pixel values
 * @returns { mean: number, std: number }
 */
export function calculateStats(pixels: number[]): { mean: number; std: number } {
  if (pixels.length === 0) return { mean: 0, std: 0 };

  const sum = pixels.reduce((a, b) => a + b, 0);
  const mean = sum / pixels.length;

  const variance = pixels.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / pixels.length;
  const std = Math.sqrt(variance);

  return { mean, std };
}

/**
 * Calculates SNR and CNR based on ROI and Background pixels.
 * SNR = Mean_roi / Std_bg (Common definition in medical imaging, sometimes Std_roi is used)
 * CNR = |Mean_roi - Mean_bg| / Std_bg
 * 
 * Note: There are various definitions of SNR. Rose criterion uses Mean_signal / Std_noise.
 * Here we assume the background ROI represents the noise.
 * 
 * @param roiPixels Pixel values from the Region of Interest
 * @param bgPixels Pixel values from the Background region
 * @returns MetricsResult
 */
export function calculateMetrics(roiPixels: number[], bgPixels: number[]): MetricsResult {
  const roiStats = calculateStats(roiPixels);
  const bgStats = calculateStats(bgPixels);

  // Avoid division by zero
  const noise = bgStats.std === 0 ? 0.0001 : bgStats.std;

  const snr = roiStats.mean / noise;
  const cnr = Math.abs(roiStats.mean - bgStats.mean) / noise;

  return {
    snr,
    cnr,
    meanRoi: roiStats.mean,
    stdRoi: roiStats.std,
    meanBg: bgStats.mean,
    stdBg: bgStats.std,
  };
}
