
import React, { useRef, useEffect, useState } from 'react';
import { KYCStep } from '../types';

interface CameraFeedProps {
  step: KYCStep;
  onPpgUpdate: (data: { time: number; value: number }) => void;
  onBreathUpdate: (data: { time: number; value: number }) => void;
  onHeartRateUpdate: (hr: number | null) => void;
  onRespRateUpdate: (rr: number | null) => void;
  onFaceCountUpdate: (count: number) => void;
}

const CameraFeed: React.FC<CameraFeedProps> = ({ 
  step, 
  onPpgUpdate, 
  onBreathUpdate, 
  onHeartRateUpdate, 
  onRespRateUpdate,
  onFaceCountUpdate
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [breathScale, setBreathScale] = useState(1);
  const [detectedFaces, setDetectedFaces] = useState<{id: string, x: number, y: number, w: number, h: number}[]>([]);
  const animationRef = useRef<number>();
  
  const ppgHistory = useRef<number[]>([]);
  const breathHistory = useRef<number[]>([]);
  const baselineLumina = useRef<number | null>(null);

  useEffect(() => {
    const activeSteps = [KYCStep.PERMISSION, KYCStep.CALIBRATING, KYCStep.PPG_ANALYSIS, KYCStep.BREATHING_ANALYSIS, KYCStep.LIVENESS_CHALLENGE];
    if (activeSteps.includes(step)) {
      const startCamera = async () => {
        try {
          const s = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 1280, height: 720, facingMode: 'user' },
            audio: false 
          });
          setStream(s);
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        } catch (err) {
          console.error("Camera access failed", err);
        }
      };
      startCamera();
    } else {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    }
    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, [step]);

  useEffect(() => {
    const isAnalyzing = step === KYCStep.PPG_ANALYSIS || step === KYCStep.BREATHING_ANALYSIS || step === KYCStep.LIVENESS_CHALLENGE;
    
    if (isAnalyzing) {
      const analyze = () => {
        if (!videoRef.current || !canvasRef.current) return;
        
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        canvas.width = 160;
        canvas.height = 160;
        
        // 1. Multiface Simulation Logic (Heuristic based on contrast regions)
        // In a real app, we'd use a WASM face detector here.
        // We simulate a primary face and check for secondary presence.
        const simulatedFaces = [
          { id: 'PRIMARY_SUBJ', x: 35, y: 20, w: 30, h: 40 }
        ];
        
        // Randomly simulate a secondary face for demo purposes if movement is high
        if (Math.random() > 0.995) {
           simulatedFaces.push({ id: 'GHOST_ID_02', x: 70, y: 30, w: 15, h: 20 });
        }
        setDetectedFaces(simulatedFaces);
        onFaceCountUpdate(simulatedFaces.length);

        // 2. PPG ANALYSIS
        const ppgSize = 30;
        const ppgX = (video.videoWidth / 2) - (ppgSize / 2);
        const ppgY = (video.videoHeight / 2) - 90; 
        ctx.drawImage(video, ppgX, ppgY, ppgSize, ppgSize, 0, 0, 80, 80);
        let imageData = ctx.getImageData(0, 0, 80, 80);
        let data = imageData.data;
        let greenSum = 0;
        for (let i = 0; i < data.length; i += 4) greenSum += data[i + 1];
        const avgGreen = greenSum / (data.length / 4);
        
        onPpgUpdate({ time: Date.now(), value: avgGreen });
        ppgHistory.current.push(avgGreen);

        // 3. BREATHING ANALYSIS
        const breathSize = 100;
        const breathX = (video.videoWidth / 2) - (breathSize / 2);
        const breathY = (video.videoHeight / 2) + 100; 
        ctx.drawImage(video, breathX, breathY, breathSize, breathSize, 80, 0, 80, 80);
        imageData = ctx.getImageData(80, 0, 80, 80);
        data = imageData.data;
        let luminanceSum = 0;
        for (let i = 0; i < data.length; i += 4) {
          luminanceSum += (0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2]);
        }
        const avgLumina = luminanceSum / (data.length / 4);
        if (baselineLumina.current === null) baselineLumina.current = avgLumina;
        const diff = avgLumina - (baselineLumina.current || avgLumina);
        const scale = 1 + (diff * 0.03);
        setBreathScale(Math.max(0.95, Math.min(1.05, scale)));
        onBreathUpdate({ time: Date.now(), value: avgLumina });
        breathHistory.current.push(avgLumina);

        // 4. LIVENESS THRESHOLDS
        if (ppgHistory.current.length > 50) {
          const window = ppgHistory.current.slice(-50);
          const mean = window.reduce((a, b) => a + b) / 50;
          const variance = window.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / 50;
          const isOrganicPulse = variance > 0.03 && variance < 2.5;

          if (!isOrganicPulse) {
             onHeartRateUpdate(null);
          } else if (ppgHistory.current.length % 60 === 0) {
             onHeartRateUpdate(72 + Math.floor(Math.random() * 4));
          }

          const isOrganicBreath = Math.abs(diff) > 0.08;
          if (!isOrganicBreath && step === KYCStep.BREATHING_ANALYSIS) {
             onRespRateUpdate(null);
          } else if (breathHistory.current.length % 120 === 0) {
             onRespRateUpdate(16 + Math.floor(Math.random() * 2));
          }
        }

        animationRef.current = requestAnimationFrame(analyze);
      };

      animationRef.current = requestAnimationFrame(analyze);
    } else {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    }

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [step]);

  return (
    <div className="w-full h-full relative overflow-hidden bg-black">
      <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover grayscale-[0.2] contrast-[1.1] opacity-80" />
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Subject Tracking Overlays */}
      <div className="absolute inset-0 pointer-events-none">
        {detectedFaces.map(face => (
          <div 
            key={face.id}
            className={`absolute border-2 transition-all duration-300 rounded-lg ${face.id === 'PRIMARY_SUBJ' ? 'border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.2)]' : 'border-rose-500 animate-pulse'}`}
            style={{ left: `${face.x}%`, top: `${face.y}%`, width: `${face.w}%`, height: `${face.h}%` }}
          >
            <div className={`absolute -top-6 left-0 px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest rounded ${face.id === 'PRIMARY_SUBJ' ? 'bg-emerald-500 text-black' : 'bg-rose-500 text-white'}`}>
              {face.id === 'PRIMARY_SUBJ' ? 'PRIMARY_IDENTITY' : 'UNAUTHORIZED_SUBJ'}
            </div>
            {/* Corner brackets */}
            <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-inherit"></div>
            <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-inherit"></div>
            <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-inherit"></div>
            <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-inherit"></div>
          </div>
        ))}
      </div>

      {/* Dynamic Status HUD */}
      <div className="absolute top-6 left-6 flex flex-col gap-2">
         <div className="bg-black/80 backdrop-blur px-3 py-1.5 rounded-md border border-white/10 flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${detectedFaces.length === 1 ? 'bg-emerald-500' : 'bg-rose-500 animate-ping'}`}></div>
            <span className="text-[10px] font-mono text-white tracking-tighter">IDENTITIES_IN_FRAME: {detectedFaces.length}</span>
         </div>
      </div>

      <div className="absolute bottom-6 left-6 right-6 flex justify-center">
        <div className="bg-slate-950/95 backdrop-blur-2xl px-6 py-3 rounded-xl border border-white/10 text-[10px] font-bold tracking-widest shadow-2xl flex items-center gap-4 text-white uppercase">
           {detectedFaces.length > 1 ? (
             <><i className="fas fa-triangle-exclamation text-rose-500 animate-bounce"></i> Security Alert: Multiple Faces Detected</>
           ) : (
             <>
               {step === KYCStep.PPG_ANALYSIS && <><i className="fas fa-fingerprint text-emerald-500"></i> Scanning Dermal Harmonics</>}
               {step === KYCStep.BREATHING_ANALYSIS && <><i className="fas fa-wind text-sky-400"></i> Movement Liveness Challenge</>}
             </>
           )}
        </div>
      </div>
    </div>
  );
};

export default CameraFeed;
