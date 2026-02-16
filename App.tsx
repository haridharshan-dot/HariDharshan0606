
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { KYCStep, VerificationResult } from './types';
import CameraFeed from './components/CameraFeed';
import PPGChart from './components/PPGChart';
import AgentInterface from './components/AgentInterface';

const App: React.FC = () => {
  const [step, setStep] = useState<KYCStep>(KYCStep.IDLE);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [ppgData, setPpgData] = useState<{ time: number; value: number }[]>([]);
  const [breathData, setBreathData] = useState<{ time: number; value: number }[]>([]);
  const [heartRate, setHeartRate] = useState<number | null>(null);
  const [respRate, setRespRate] = useState<number | null>(null);
  const [faceCount, setFaceCount] = useState<number>(0);
  
  const handleStart = () => {
    setStep(KYCStep.PERMISSION);
  };

  const onVerificationComplete = (finalResult: VerificationResult) => {
    setResult(finalResult);
    setStep(KYCStep.COMPLETED);
  };

  const resetApp = () => {
    setStep(KYCStep.IDLE);
    setResult(null);
    setPpgData([]);
    setBreathData([]);
    setHeartRate(null);
    setRespRate(null);
    setFaceCount(0);
  };

  const isBiometricActive = [KYCStep.PPG_ANALYSIS, KYCStep.BREATHING_ANALYSIS, KYCStep.LIVENESS_CHALLENGE].includes(step);

  return (
    <div className={`flex flex-col min-h-screen ${isBiometricActive ? 'bg-emerald-950/20' : 'bg-slate-950'} text-white font-sans transition-colors duration-1000`}>
      <header className="border-b border-emerald-500/20 p-4 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${isBiometricActive ? 'bg-emerald-600' : 'bg-indigo-600'} rounded-lg flex items-center justify-center shadow-lg transition-colors duration-500`}>
              <i className="fas fa-biohazard text-xl text-white"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Verity<span className="text-emerald-400">Scan</span></h1>
              <p className="text-[10px] uppercase tracking-widest text-emerald-500/70 font-bold">Biometric Liveness Protocol</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             {step !== KYCStep.IDLE && (
                <button 
                  onClick={resetApp}
                  className="px-4 py-1.5 rounded-md bg-white/5 border border-white/10 text-xs text-slate-400 hover:text-white transition-all hover:bg-white/10"
                >
                  Terminate Session
                </button>
             )}
             <div className="px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20 text-[10px] font-mono text-emerald-400 animate-pulse">
               SYSTEM_LIVE: {step}
             </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-slate-900/50 border border-emerald-500/10 rounded-xl p-5 backdrop-blur-sm">
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-emerald-500 font-bold mb-4">Biometric Metrics</h3>
            <div className="space-y-6">
              <div>
                <label className="text-[10px] text-slate-500 block mb-1">HEART RATE</label>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-mono font-bold text-emerald-400">{heartRate || '--'}</span>
                  <span className="text-xs text-slate-500">BPM</span>
                </div>
              </div>
              
              <div>
                <label className="text-[10px] text-slate-500 block mb-1">RESPIRATORY RATE</label>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-mono font-bold text-sky-400">{respRate || '--'}</span>
                  <span className="text-xs text-slate-500">BR/MIN</span>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-500 block mb-1">IDENTITY ISOLATION</label>
                <div className={`text-xl font-mono ${faceCount === 1 ? 'text-emerald-400' : 'text-rose-500'}`}>
                  {faceCount === 0 ? 'SEARCHING...' : faceCount === 1 ? 'SECURE' : 'COMPROMISED'}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/50 border border-white/5 rounded-xl p-5">
             <h3 className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-4">Environment Check</h3>
             <ul className="text-xs space-y-3">
               <li className="flex justify-between items-center">
                 <span className="text-slate-400">Subject Count</span>
                 <span className={faceCount === 1 ? 'text-emerald-500' : 'text-rose-500'}>{faceCount}</span>
               </li>
               <li className="flex justify-between items-center">
                 <span className="text-slate-400">Lighting</span>
                 <span className="text-emerald-500">OPTIMAL</span>
               </li>
             </ul>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          {step === KYCStep.IDLE ? (
            <div className="bg-slate-900/40 border border-emerald-500/10 rounded-2xl p-12 text-center space-y-8 backdrop-blur-sm h-full flex flex-col justify-center">
              <div className="max-w-md mx-auto space-y-6">
                <div className="w-24 h-24 bg-emerald-500/10 rounded-3xl flex items-center justify-center mx-auto border border-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.1)]">
                  <i className="fas fa-id-card-clip text-5xl text-emerald-500"></i>
                </div>
                <div className="space-y-2">
                  <h2 className="text-4xl font-black tracking-tight">Liveness <span className="text-emerald-400">V3.5</span></h2>
                  <p className="text-slate-400 text-lg leading-relaxed">
                    Identity verification with sub-pixel dermal analysis and <b>Multi-subject Isolation</b>.
                  </p>
                </div>
                <button 
                  onClick={handleStart}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-all shadow-xl shadow-emerald-900/20 active:scale-[0.98] text-lg"
                >
                  Initialize Verification
                </button>
              </div>
            </div>
          ) : step === KYCStep.COMPLETED && result ? (
            <div className="bg-slate-900/40 border border-emerald-500/20 rounded-2xl p-12 text-center space-y-6 animate-in fade-in zoom-in duration-700 h-full flex flex-col justify-center">
               <div className={`w-24 h-24 mx-auto rounded-3xl flex items-center justify-center border-2 ${result.isHuman ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10' : 'border-rose-500/50 text-rose-500 bg-rose-500/10'} shadow-2xl`}>
                 <i className={`fas ${result.isHuman ? 'fa-shield-check' : 'fa-shield-xmark'} text-5xl`}></i>
               </div>
               <div className="space-y-2">
                 <h2 className="text-3xl font-black">{result.isHuman ? 'Identity Verified' : 'Access Denied'}</h2>
                 <p className="text-slate-400">Biometric fingerprinting and Isolation check complete.</p>
               </div>
               
               <div className="text-left bg-black/20 rounded-xl p-6 max-w-lg mx-auto w-full space-y-3 border border-white/5">
                 {result.details.map((detail, idx) => (
                   <div key={idx} className="flex gap-3 text-sm items-center py-1 border-b border-white/5 last:border-0">
                     <i className={`fas fa-check-double text-[10px] ${result.isHuman ? 'text-emerald-500' : 'text-rose-500'}`}></i>
                     <span className="text-slate-300 font-medium">{detail}</span>
                   </div>
                 ))}
                 <div className="flex gap-3 text-sm items-center py-1 text-slate-400">
                    <i className="fas fa-users-viewfinder text-[10px]"></i>
                    <span>Subjects detected during session: {result.faceCount}</span>
                 </div>
               </div>

               <button onClick={resetApp} className="mt-4 text-emerald-400 hover:text-white text-sm font-bold transition-colors uppercase tracking-widest">New Session</button>
            </div>
          ) : (
            <>
              <div className="relative aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10 ring-1 ring-emerald-500/20">
                <CameraFeed 
                  step={step} 
                  onPpgUpdate={(data) => setPpgData(prev => [...prev, data].slice(-100))}
                  onBreathUpdate={(data) => setBreathData(prev => [...prev, data].slice(-100))}
                  onHeartRateUpdate={setHeartRate}
                  onRespRateUpdate={setRespRate}
                  onFaceCountUpdate={setFaceCount}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/80 border border-emerald-500/20 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-[10px] font-bold uppercase text-emerald-500">Vascular (PPG)</h4>
                    <span className="text-[10px] font-mono text-slate-500">CHANNEL_01</span>
                  </div>
                  <div className="h-20 w-full">
                    <PPGChart data={ppgData} color="#10b981" />
                  </div>
                </div>
                <div className="bg-slate-900/80 border border-sky-500/20 rounded-xl p-4">
                   <div className="flex justify-between items-center mb-2">
                    <h4 className="text-[10px] font-bold uppercase text-sky-500">Respiratory Wave</h4>
                    <span className="text-[10px] font-mono text-slate-500">CHANNEL_02</span>
                  </div>
                  <div className="h-20 w-full">
                    <PPGChart data={breathData} color="#0ea5e9" />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-3 h-full">
          <AgentInterface 
            step={step} 
            setStep={setStep} 
            onComplete={onVerificationComplete}
            heartRate={heartRate}
            respRate={respRate}
            faceCount={faceCount}
          />
        </div>

      </main>

      <footer className="mt-auto py-6 border-t border-white/5 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
           <div className="text-[10px] text-slate-500 font-mono">NODE_TX: {Math.random().toString(36).substring(7).toUpperCase()}</div>
           <p className="text-slate-600 text-[9px] uppercase tracking-widest">
            Streamlit-Inspired Biometric Interface • Multiface Verification Enabled
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
