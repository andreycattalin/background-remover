# CUTOUT — Client-Side Background Remover

Background removal that runs **entirely in the browser**. No uploads, no server, no API keys. Your images stay on your device.

## Tech

| Layer | Library |
|---|---|
| UI | React 18 + Vite |
| AI model | `@imgly/background-removal` |
| Runtime | ONNX Runtime Web (WASM) |
| Inference | ISNET-FP16 segmentation model |

## Features

- ✅ Drag & drop or click to upload
- ✅ Before/After slider comparison
- ✅ PNG download with transparency
- ✅ Progress bar (model download + inference)
- ✅ Model cached after first run (~70MB, one-time)
- ✅ Supports PNG, JPG, WEBP
- ✅ Mobile friendly

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Build for Production

```bash
npm run build
npm run preview
```

> ⚠️ The `vite.config.js` sets `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` headers required for SharedArrayBuffer (used by WASM threads). Make sure your production server also sends these headers.

## First Run

The first time you process an image, the ONNX model (~70MB) is downloaded from the `@imgly/background-removal` CDN and cached in the browser's Cache API. All subsequent runs are instant.

## Nginx Production Headers

```nginx
add_header Cross-Origin-Opener-Policy "same-origin";
add_header Cross-Origin-Embedder-Policy "require-corp";
```
