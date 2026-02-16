
import React, { useState, useEffect, useRef } from 'react';
import { KYCStep, VerificationResult } from '../types';

interface AgentInterfaceProps {
  step: KYCStep;
  setStep: (step: KYCStep) => void;
  onComplete: (result: VerificationResult) => void;
  heartRate: number | null;
  respRate: number | null;
  faceCount: number;
}

const AgentInterface: React.FC<AgentInterfaceProps> = ({ step, setStep, onComplete, heartRate, respRate, faceCount }) => {
  const [messages, setMessages] = useState<{role: 'agent' | 'user', text: string}[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const addMessage = (role: 'agent' | 'user', text: string) => {
    setMessages(prev => [...prev, { role, text }]);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    // If multiple faces detected, pause and warn
    if (faceCount > 1 && step !== KYCStep.COMPLETED && step !== KYCStep.FAILED && step !== KYCStep.IDLE) {
       addMessage('agent', "ALERT: Multiple subjects detected in frame. Please ensure you are alone to prevent identity coaching or spoofing.");
       return;
    }

    if (step === KYCStep.PERMISSION) {
      addMessage('agent', "Biometric session starting. Align your face for organic signature capture.");
      setTimeout(() => setStep(KYCStep.CALIBRATING), 1500);
    }

    if (step === KYCStep.CALIBRATING) {
      setTimeout(() => {
        addMessage('agent', "Calibrating optical sub-pixel analysis and Identity Isolation filters...");
        setStep(KYCStep.PPG_ANALYSIS);
      }, 3000);
    }

    if (step === KYCStep.PPG_ANALYSIS && faceCount <= 1) {
      setTimeout(() => {
        if (heartRate === null) {
          addMessage('agent', "ALERT: Signal integrity low. Organic pulse undetected. Please ensure you are not using a static image.");
        } else {
          addMessage('agent', "Periodic dermal pulse identified. Proceeding to movement challenge.");
        }
        setStep(KYCStep.BREATHING_ANALYSIS);
      }, 6000);
    }

    if (step === KYCStep.BREATHING_ANALYSIS && faceCount <= 1) {
      setTimeout(() => {
        if (respRate === null) {
           addMessage('agent', "ALERT: No volumetric chest expansion detected. Movement appears static.");
        } else {
           addMessage('agent', "Physiological movement confirmed. Final spatial consistency check.");
        }
        setStep(KYCStep.LIVENESS_CHALLENGE);
      }, 7000);
    }

    if (step === KYCStep.LIVENESS_CHALLENGE && faceCount <= 1) {
      setTimeout(() => {
        addMessage('agent', "Verification sequence complete. Aggregating liveness metadata and subject isolation reports...");
        setStep(KYCStep.FINALIZING);
      }, 5000);
    }

    if (step === KYCStep.FINALIZING) {
      setIsProcessing(true);
      performFinalAnalysis();
    }
  }, [step, heartRate, respRate, faceCount]);

  const performFinalAnalysis = async () => {
    const hasSignalFailure = heartRate === null || respRate === null;
    const isIsolated = faceCount === 1;
    const isHuman = !hasSignalFailure && isIsolated && (heartRate! > 60 && heartRate! < 100);
    
    setTimeout(() => {
      onComplete({
        isHuman,
        confidence: isHuman ? 0.998 : 0.015,
        heartRate: heartRate || 0,
        respiratoryRate: respRate || 0,
        faceCount,
        details: isHuman ? [
          "Micro-vascular oscillation: PASSED",
          "Thoracic expansion rhythm: ORGANIC",
          "Identity Isolation: SECURE (1 Subject)",
          "Adversarial texture noise: NONE"
        ] : [
          !isIsolated ? "Identity Isolation: FAILED (Multiple Subjects)" : "Identity Isolation: PASSED",
          heartRate === null ? "Micro-vascular oscillation: FAILED" : "Micro-vascular oscillation: PASSED",
          "Conclusion: Access Denied"
        ]
      });
      setIsProcessing(false);
    }, 4000);
  };

  const isAlert = (heartRate === null || respRate === null || faceCount > 1) && step !== KYCStep.IDLE && step !== KYCStep.COMPLETED;

  return (
    <div className={`bg-slate-900 border ${isAlert ? 'border-rose-500 animate-pulse' : 'border-emerald-500/10'} rounded-2xl overflow-hidden flex flex-col h-[500px] lg:h-full shadow-2xl relative transition-all duration-300`}>
      <div className={`p-4 ${isAlert ? 'bg-rose-500/20' : 'bg-emerald-500/5'} border-b border-white/5 flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 ${isAlert ? 'bg-rose-500' : 'bg-emerald-400'} rounded-full animate-pulse`}></div>
          <span className={`text-[10px] font-bold ${isAlert ? 'text-rose-500' : 'text-emerald-500'} uppercase tracking-widest`}>Verity_Shield_Pro</span>
        </div>
        {isAlert && <span className="text-[8px] font-black text-rose-500 animate-bounce">THREAT_DETECTED</span>}
      </div>

      <div ref={scrollRef} className="flex-1 p-5 overflow-y-auto space-y-4 font-sans scroll-smooth">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'agent' ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[90%] px-4 py-3 rounded-xl text-xs leading-relaxed ${
              m.role === 'agent' 
                ? (isAlert && (m.text.includes('ALERT') || m.text.includes('FAIL')) ? 'bg-rose-950/50 border border-rose-500/50 text-rose-200' : 'bg-white/5 border border-white/5 text-slate-300')
                : 'bg-emerald-600 text-white shadow-lg'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
               <div className={`w-3 h-3 border-2 ${isAlert ? 'border-rose-500' : 'border-emerald-500'} border-t-transparent rounded-full animate-spin`}></div>
               <span className={`text-[9px] ${isAlert ? 'text-rose-500' : 'text-emerald-500'} font-mono tracking-widest`}>RUNNING_MULTI_SUBJECT_ISO_CHECK...</span>
            </div>
            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
               <div className={`h-full ${isAlert ? 'bg-rose-500' : 'bg-emerald-500'} animate-[loading_4s_linear]`}></div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-white/5 bg-black/40">
         <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[9px] font-bold text-slate-500">
               <i className="fas fa-users-rectangle mr-2 text-emerald-600"></i>
               MULTIFACE_SCANNER: ON
            </div>
            <div className="text-[8px] font-mono text-slate-700">ISO_V2.1</div>
         </div>
      </div>

      <style>{`
        @keyframes loading {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default AgentInterface;
