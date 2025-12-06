# X-Ray Clarity Lab

An interactive web application demonstrating the effects of technical parameters (kV, mA, time) and image processing on X-ray image quality. Built with React, TypeScript, Vite, and OpenCV.js.

## Features

- **DICOM Viewer**: Load and view DICOM files (drag & drop).
- **Real-time Simulation**:
  - **kV (Contrast)**: Simulates the effect of beam energy on image contrast.
  - **mA & Time (Noise)**: Simulates quantum mottle (noise) based on exposure.
  - **Brightness & Contrast**: Standard image adjustments.
  - **Filters**: Apply Low-pass (blur), High-pass (sharpen), and Edge Enhancement.
- **Image Quality Metrics**:
  - **SNR (Signal-to-Noise Ratio)**
  - **CNR (Contrast-to-Noise Ratio)**
  - Interactive ROI (Region of Interest) selection for signal and background.
- **Export**: Save the simulated image as a PNG snapshot.

## Prerequisites

- Node.js (v18 or higher recommended)
- npm

## Installation

1. Clone the repository (or extract the zip).
2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

Start the development server:

```bash
npm run dev
```

Open your browser at `http://localhost:5173` (or the URL shown in the terminal).

## Usage Guide

1. **Load Image**: Drag and drop a DICOM file into the viewer area.
2. **Adjust Controls**:
   - Use the sliders on the right panel to change kV, mA, Time, Brightness, and Contrast.
   - Select a filter from the dropdown.
3. **Measure Metrics**:
   - Select **"Draw Signal ROI"** (Green) and drag on the image to define the anatomical structure.
   - Select **"Draw Background ROI"** (Blue) and drag on a background area to define the noise reference.
   - View the calculated SNR and CNR in the metrics panel.
4. **Save**: Click "Snapshot" to download the current view as a PNG.

## Privacy & Anonymization

- The application runs entirely **client-side**. No images are uploaded to any server.
- Basic anonymization is performed in memory before processing (though the original file on disk is untouched).
- **Caution**: Always ensure you have the right to use and view the DICOM files.

## Technical Details

- **Framework**: Vite + React + TypeScript
- **Styling**: Tailwind CSS
- **DICOM Parsing**: CornerstoneJS (core, wado-image-loader, dicom-parser)
- **Image Processing**: OpenCV.js (WebAssembly)
- **Simulation Logic**:
  - Noise is generated using Gaussian distribution scaled by `1/sqrt(mAs)`.
  - Contrast is simulated by adjusting the pixel value distribution (alpha blending) based on kV.

## Troubleshooting

- **OpenCV not loading**: Ensure you have an internet connection to load OpenCV.js from the CDN, or download `opencv.js` to the `public/` folder.
- **Build errors**: Ensure you are using a recent version of Node.js.
