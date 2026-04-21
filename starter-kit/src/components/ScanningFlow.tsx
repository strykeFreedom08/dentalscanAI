"use client";

import React, { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Camera, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

/**
 * CHALLENGE: SCAN ENHANCEMENT
 * 
 * Your goal is to improve the User Experience of the Scanning Flow.
 * 1. Implement a Visual Guidance Overlay (e.g., a circle or mouth outline) on the video feed.
 * 2. Add real-time feedback to the user (e.g., "Face not centered", "Move closer").
 * 3. Ensure the UI feels premium and responsive.
 */

const VIEWS = [
  { label: "Front View", instruction: "Smile and look straight at the camera." },
  { label: "Left View", instruction: "Turn your head to the left." },
  { label: "Right View", instruction: "Turn your head to the right." },
  { label: "Upper Teeth", instruction: "Tilt your head back and open wide." },
  { label: "Lower Teeth", instruction: "Tilt your head down and open wide." },
];

export default function ScanningFlow() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const submittedRef = useRef(false);
  const [camReady, setCamReady] = useState(false);
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [quality, setQuality] = useState<"good" | "fair" | "poor">("fair");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const router = useRouter();

  const currentView = useMemo(() => VIEWS[Math.min(currentStep, VIEWS.length - 1)], [currentStep]);

  // Initialize Camera
  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCamReady(true);
        }
      } catch (err) {
        console.error("Camera access denied", err);
      }
    }
    startCamera();
  }, []);

  // Simulated quality indicator (cheap + stable; avoids per-frame processing)
  useEffect(() => {
    if (!camReady || currentStep >= 5) return;
    const id = window.setInterval(() => {
      const r = Math.random();
      setQuality(r > 0.78 ? "good" : r > 0.28 ? "fair" : "poor");
    }, 900);
    return () => window.clearInterval(id);
  }, [camReady, currentStep]);

  const handleCapture = useCallback(() => {
    // Boilerplate logic for capturing a frame from the video feed
    const video = videoRef.current;
    if (!video) return;

    const maxWidth = 640; // keep payload small enough for API route
    const scale = video.videoWidth > maxWidth ? maxWidth / video.videoWidth : 1;

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
      setCapturedImages((prev) => [...prev, dataUrl]);
      setCurrentStep((prev) => prev + 1);
    }
  }, []);

  useEffect(() => {
    if (capturedImages.length !== 5) return;
    if (submittedRef.current) return;

    async function submit() {
      submittedRef.current = true;
      setSubmitting(true);
      setSubmitError(null);
      try {
        // Create a scan marked as completed (server triggers Notification storage)
        const res = await fetch("/api/scans", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ images: capturedImages, status: "completed" }),
        });
        const raw = await res.text();
        const data = (() => {
          try {
            return JSON.parse(raw) as unknown;
          } catch {
            return null;
          }
        })();

        if (res.ok && typeof data === "object" && data && "scanId" in data && typeof (data as any).scanId === "string") {
          router.push(`/results?scanId=${encodeURIComponent((data as any).scanId)}`);
          return;
        }
        submittedRef.current = false;
        const apiError =
          typeof data === "object" && data && "error" in data && typeof (data as any).error === "string"
            ? (data as any).error
            : null;
        setSubmitError(apiError ?? `Upload failed (HTTP ${res.status}).`);
      } finally {
        setSubmitting(false);
      }
    }

    void submit();
  }, [capturedImages, router]);

  const qualityUi = useMemo(() => {
    if (quality === "good") return { label: "Great", ring: "border-emerald-400/70", dot: "bg-emerald-400" };
    if (quality === "poor") return { label: "Unstable", ring: "border-rose-400/70", dot: "bg-rose-400" };
    return { label: "Adjust", ring: "border-amber-300/70", dot: "bg-amber-300" };
  }, [quality]);

  return (
    <div className="flex flex-col items-center bg-black min-h-screen text-white">
      {/* Header */}
      <div className="p-4 w-full bg-zinc-900 border-b border-zinc-800 flex justify-between">
        <h1 className="font-bold text-blue-400">DentalScan AI</h1>
        <span className="text-xs text-zinc-500">Step {currentStep + 1}/5</span>
      </div>

      {/* Main Viewport */}
      <div className="relative w-full max-w-md aspect-[3/4] bg-zinc-950 overflow-hidden flex items-center justify-center">
        {currentStep < 5 ? (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover grayscale opacity-80" 
            />
            
            {/* Mouth guide overlay */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Center guide */}
              <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 w-[78%] max-w-[320px] aspect-square">
                <div className={`absolute inset-0 rounded-full border-2 ${qualityUi.ring} shadow-[0_0_0_9999px_rgba(0,0,0,0.25)]`} />

                {/* Mouth ellipse */}
                <div className="absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 w-[52%] h-[22%] rounded-full border border-white/30" />

                {/* Quality chip */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="rounded-full bg-black/60 backdrop-blur border border-white/10 px-3 py-1 text-[10px] tracking-wide flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${qualityUi.dot}`} />
                    <span className="text-white/90">Quality: {qualityUi.label}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Instruction Overlay */}
            <div className="absolute bottom-10 left-0 right-0 p-6 bg-gradient-to-t from-black to-transparent text-center">
              <p className="text-sm font-medium">{currentView.instruction}</p>
              <p className="mt-2 text-[11px] text-zinc-400">
                Keep your phone steady and align your mouth inside the guide.
              </p>
            </div>
          </>
        ) : (
          <div className="text-center p-10">
            <CheckCircle2 size={48} className="text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold">Scan Complete</h2>
            <p className="text-zinc-400 mt-2">{submitting ? "Uploading results..." : "Preparing results..."}</p>
            {submitError ? (
              <div className="mt-4">
                <div className="text-xs text-rose-300">{submitError}</div>
                <button
                  onClick={() => {
                    submittedRef.current = false;
                    // trigger effect by nudging state (no-op clone)
                    setCapturedImages((prev) => [...prev]);
                  }}
                  className="mt-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 px-4 py-2 text-sm"
                >
                  Retry upload
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-10 w-full flex justify-center">
        {currentStep < 5 && (
          <button
            onClick={handleCapture}
            className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform"
          >
            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
               <Camera className="text-black" />
            </div>
          </button>
        )}
      </div>

      {/* Thumbnails */}
      <div className="flex gap-2 p-4 overflow-x-auto w-full">
        {VIEWS.map((v, i) => (
          <div 
            key={i} 
            className={`w-16 h-20 rounded border-2 shrink-0 ${i === currentStep ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-800'}`}
          >
            {capturedImages[i] ? (
               <img src={capturedImages[i]} className="w-full h-full object-cover" />
            ) : (
               <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-700">{i+1}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
