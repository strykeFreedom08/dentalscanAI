# DentalScan AI – Technical & UX Audit (≤300 words)

The 5-angle capture flow is the product’s “moment of truth”, but it’s easy for patients to capture unusable frames due to distance, framing, and motion. The highest-impact UX improvements are ones that reduce ambiguity while keeping the camera preview smooth.

**What could be smoother**
- Add a clear, centered mouth/face guide and keep it consistent across steps. Patients need to know “where to put their face” instantly.
- Provide real-time feedback (“Move closer”, “Too far”, “Hold steady”, “Good”) and a simple quality indicator that rewards stability.
- Reduce cognitive load between steps: show the next angle preview, confirm the last shot, and offer an easy retake per step rather than a full restart.
- Make error states actionable (camera permission denied, network failure on upload) with “Retry” and troubleshooting guidance.

**Technical challenges / risks (mobile camera stability)**
- Motion blur and rolling shutter from hand tremor; frames can look acceptable in preview but be low quality for AI.
- Autofocus hunting and exposure shifts when the face moves; lighting variance across environments (bathroom vs bedroom) affects results.
- Device constraints: low-end phones struggle with high-resolution processing, causing dropped frames and UI jank if work is done per-frame on the main thread.
- Upload constraints: base64 images can exceed request limits; compression/downscaling and progressive upload are needed.
- Orientation changes and camera stream lifecycle: backgrounding the app or switching tabs can stop tracks; proper cleanup/re-init is required.

Overall: prioritize guidance + stability feedback, and keep processing lightweight (throttle computations, avoid per-frame heavy work) to maintain a premium feel.
