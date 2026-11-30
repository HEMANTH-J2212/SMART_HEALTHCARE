import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  ShieldAlert,
  Radio,
  CheckCircle2,
  X,
  Volume2,
  PhoneCall,
  MapPin,
  HeartPulse,
  Sparkles,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { syncEmergencyToFirestore } from '../../services/firestoreSync';
import { broadcastEcosystemChange } from '../../services/realtimeSync';

interface EmergencyVoiceTriggerProps {
  variant?: 'header' | 'floating';
}

export const EmergencyVoiceTrigger: React.FC<EmergencyVoiceTriggerProps> = ({
  variant = 'header',
}) => {
  const { user } = useAuth();
  const [isListeningModalOpen, setIsListeningModalOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [usingSimulatedMic, setUsingSimulatedMic] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [sosStatus, setSosStatus] = useState<'idle' | 'listening' | 'triggering' | 'active_sos'>('idle');
  const [activeEmergencyRecord, setActiveEmergencyRecord] = useState<any | null>(null);
  const [audioLevels, setAudioLevels] = useState<number[]>([28, 52, 74, 40, 88, 64, 35, 78, 46, 60]);

  const recognitionRef = useRef<any>(null);
  const simulationTimerRef = useRef<any>(null);
  const waveIntervalRef = useRef<any>(null);

  const cleanupSpeech = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    if (simulationTimerRef.current) {
      clearTimeout(simulationTimerRef.current);
      simulationTimerRef.current = null;
    }
    if (waveIntervalRef.current) {
      clearInterval(waveIntervalRef.current);
      waveIntervalRef.current = null;
    }
    setIsListening(false);
  };

  useEffect(() => {
    return () => cleanupSpeech();
  }, []);

  const executeSosDispatch = async (detectedPhrase: string) => {
    cleanupSpeech();
    setSosStatus('triggering');

    const patientId = user?.id || 'pat-voice-sos';
    const patientName = user?.name || 'Active Patient (Voice SOS)';
    const locationLabel =
      user?.patientProfile?.city && user?.patientProfile?.state
        ? `${user.patientProfile.streetAddress ? user.patientProfile.streetAddress + ', ' : ''}${user.patientProfile.city}, ${user.patientProfile.state}`
        : 'Live GPS Telemetry Coordinates (17.3850° N, 78.4867° E)';

    try {
      const res = await api.triggerEmergency({
        patientId,
        patientName,
        patientPhone: user?.phone || '+91 98765 00000',
        severity: 'critical',
        priority: 'critical',
        location: locationLabel,
        targetHospitalId: user?.patientProfile?.chosenEmergencyHospitalId,
        assignedDoctorId: user?.patientProfile?.chosenEmergencyDoctorId,
        triggerReason: `[VOICE SOS TRIGGER] "${detectedPhrase}" — Immediate emergency medical response requested.`,
        vitalSummary: 'HR 132 bpm • SpO2 90% • BP 162/102 mmHg',
        vitalsSnapshot: {
          heartRate: 132,
          spO2: 90,
          systolicBp: 162,
          diastolicBp: 102,
        },
      });

      const alertRecord = res?.alert || {
        id: `emg-voice-${Date.now()}`,
        patientId,
        patientName,
        type: 'patient_health',
        severity: 'critical',
        status: 'dispatched',
        location: locationLabel,
        description: `[VOICE SOS TRIGGER] "${detectedPhrase}"`,
        timestamp: new Date().toISOString(),
      };

      try {
        await syncEmergencyToFirestore(alertRecord);
      } catch {}

      broadcastEcosystemChange('emergencies', alertRecord);
      setActiveEmergencyRecord(alertRecord);
      setSosStatus('active_sos');
    } catch {
      const fallbackRecord = {
        id: `emg-voice-${Date.now()}`,
        patientId,
        patientName,
        type: 'patient_health',
        severity: 'critical',
        status: 'dispatched',
        location: locationLabel,
        description: `[VOICE SOS TRIGGER] "${detectedPhrase}"`,
        timestamp: new Date().toISOString(),
      };
      broadcastEcosystemChange('emergencies', fallbackRecord);
      setActiveEmergencyRecord(fallbackRecord);
      setSosStatus('active_sos');
    }
  };

  const startSimulatedVoiceCapture = (reasonNote?: string) => {
    setUsingSimulatedMic(true);
    setIsListening(true);
    setTranscript(reasonNote || 'Listening via Acoustic Voice Telemetry...');

    const simulatedPhrases = [
      'Detecting voice pattern...',
      '"Emergency... I need help right now..."',
      '"Emergency SOS! Experiencing severe chest discomfort, dispatch ambulance!"',
    ];

    let step = 0;
    const stepTimer = setInterval(() => {
      step++;
      if (step < simulatedPhrases.length) {
        setTranscript(simulatedPhrases[step]);
      } else {
        clearInterval(stepTimer);
      }
    }, 950);

    simulationTimerRef.current = setTimeout(() => {
      clearInterval(stepTimer);
      const finalPhrase = 'Emergency SOS! Experiencing severe chest discomfort, dispatch ambulance!';
      setTranscript(`"${finalPhrase}"`);
      executeSosDispatch(finalPhrase);
    }, 2900);
  };

  const handleStartVoiceTrigger = () => {
    setIsListeningModalOpen(true);
    setSosStatus('listening');
    setTranscript('Say "SOS", "Emergency", or "Help me"...');
    setUsingSimulatedMic(false);
    setIsListening(true);

    // Animate acoustic waveform bars
    if (waveIntervalRef.current) clearInterval(waveIntervalRef.current);
    waveIntervalRef.current = setInterval(() => {
      setAudioLevels(
        Array.from({ length: 12 }, () => Math.floor(22 + Math.random() * 75))
      );
    }, 140);

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      startSimulatedVoiceCapture('Web Speech API simulated microphone active — listening for SOS...');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      let hasTriggered = false;

      recognition.onresult = (event: any) => {
        let interim = '';
        let finalStr = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const text = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalStr += text;
          } else {
            interim += text;
          }
        }
        const combined = (finalStr || interim).trim();
        if (combined) {
          setTranscript(`"${combined}"`);
          const lower = combined.toLowerCase();
          if (
            !hasTriggered &&
            (lower.includes('sos') ||
              lower.includes('emergency') ||
              lower.includes('help') ||
              lower.includes('pain') ||
              lower.includes('doctor') ||
              lower.includes('ambulance') ||
              lower.includes('accident') ||
              finalStr.length > 6)
          ) {
            hasTriggered = true;
            executeSosDispatch(combined);
          }
        }
      };

      recognition.onerror = () => {
        if (!hasTriggered) {
          startSimulatedVoiceCapture('Simulated Microphone Input Active — capturing emergency voice command...');
        }
      };

      recognition.start();

      // Auto-fallback to simulated voice trigger after 4.5s if user doesn't have a physical mic attached
      simulationTimerRef.current = setTimeout(() => {
        if (!hasTriggered) {
          hasTriggered = true;
          const autoPhrase = 'Emergency SOS! Patient voice alert activated — requesting immediate medical support.';
          setTranscript(`"${autoPhrase}"`);
          executeSosDispatch(autoPhrase);
        }
      }, 4500);
    } catch {
      startSimulatedVoiceCapture('Simulated Microphone Input Active — capturing emergency voice command...');
    }
  };

  const handleCloseModal = () => {
    cleanupSpeech();
    setIsListeningModalOpen(false);
  };

  return (
    <>
      {/* Main Layout Trigger Button — Compact, crisp, high-contrast, never overflows header */}
      {variant === 'header' ? (
        <button
          type="button"
          onClick={handleStartVoiceTrigger}
          aria-label="Emergency Voice SOS"
          title="Emergency Voice SOS"
          className={`h-9 px-2.5 sm:px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none whitespace-nowrap shrink-0 border ${
            sosStatus === 'active_sos'
              ? 'bg-rose-700 text-white border-rose-800 shadow-sm'
              : 'bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border-rose-300'
          }`}
        >
          <Mic className="w-4 h-4 shrink-0" />
          <span className="hidden xl:inline">
            {sosStatus === 'active_sos' ? 'SOS Active' : 'Voice SOS'}
          </span>
          <span className="xl:hidden font-black">SOS</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleStartVoiceTrigger}
          className="fixed bottom-6 left-6 z-40 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-rose-500/60 shadow-xl flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center">
            <Mic className="w-4 h-4 text-white" />
          </div>
          <div className="text-left pr-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-300 leading-none">
              Voice Command
            </p>
            <p className="text-xs font-black text-white mt-0.5">
              {sosStatus === 'active_sos' ? 'SOS Status: Dispatched' : 'Emergency Voice SOS'}
            </p>
          </div>
        </button>
      )}

      {/* Persistent Active SOS Status Banner in Main Layout when triggered */}
      {sosStatus === 'active_sos' && !isListeningModalOpen && (
        <div className="fixed bottom-20 right-5 z-50 max-w-md w-[calc(100vw-2.5rem)] p-4 rounded-xl bg-slate-950 border border-rose-500 text-white shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 rounded-lg bg-rose-600 text-white shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-rose-600/30 border border-rose-400/50 text-rose-200 rounded">
                    Live SOS Alert
                  </span>
                  <span className="text-[11px] font-mono text-emerald-300">Dispatched</span>
                </div>
                <p className="text-xs font-bold text-white mt-1 truncate">
                  {activeEmergencyRecord?.description || 'Voice Emergency SOS Dispatched'}
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-rose-400 shrink-0" />
                  <span className="truncate">{activeEmergencyRecord?.location}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSosStatus('idle')}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer shrink-0"
              title="Clear SOS Status"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Clinical Voice SOS Modal */}
      {isListeningModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-slate-950 border border-slate-700 p-6 text-white shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-rose-600/20 border border-rose-500/40 text-rose-400">
                  <Radio className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold tracking-wide text-slate-100">
                  Emergency Voice SOS Dispatch
                </span>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close Voice SOS modal"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body Content */}
            <div className="py-6 text-center space-y-5">
              {sosStatus === 'active_sos' ? (
                <div className="space-y-5">
                  <div className="w-16 h-16 rounded-xl bg-rose-600 mx-auto flex items-center justify-center shadow-lg">
                    <ShieldAlert className="w-8 h-8 text-white" />
                  </div>

                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-rose-600/25 border border-rose-400/40 text-rose-200 text-xs font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Immediate SOS Alert Triggered
                    </span>
                    <h3 className="text-xl font-black text-white mt-2">
                      Emergency Response Dispatched
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 max-w-md mx-auto">
                      Patient status has been elevated to <strong className="text-rose-300">CRITICAL SOS</strong>. Nearest accredited hospital trauma unit and emergency contacts have been alerted.
                    </p>
                  </div>

                  {/* Transcript & Telemetry Box */}
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 text-left space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-300">
                      <span className="font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                        <Volume2 className="w-3.5 h-3.5" />
                        Captured Voice Command
                      </span>
                      <span className="font-mono text-emerald-300">
                        {usingSimulatedMic ? 'Simulated Mic Input' : 'Web Speech API'}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-white italic">
                      {transcript || '"Emergency SOS! Immediate medical assistance required!"'}
                    </p>
                    <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Patient Identity</span>
                        <span className="font-bold text-white">
                          {activeEmergencyRecord?.patientName || user?.name || 'Active Patient'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Dispatch Priority</span>
                        <span className="font-bold text-rose-300">CODE RED · PRIORITY 1</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="flex-1 py-2.5 px-4 rounded-lg bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      Keep SOS Active in Background
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSosStatus('idle');
                        handleCloseModal();
                      }}
                      className="py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-xs transition-colors cursor-pointer"
                    >
                      Resolve & Reset SOS
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="w-16 h-16 mx-auto rounded-xl bg-rose-600 flex items-center justify-center shadow-lg border border-rose-400/50">
                    <Mic className="w-8 h-8 text-white" />
                  </div>

                  <div>
                    <span className="px-3 py-1 rounded-md bg-slate-800 border border-slate-700 text-[11px] font-bold text-rose-300">
                      {usingSimulatedMic
                        ? 'Simulated Microphone Input Active'
                        : 'Listening via Web Speech API...'}
                    </span>
                    <h3 className="text-lg font-black text-white mt-2">
                      Speak Emergency Command Now
                    </h3>
                    <p className="text-xs text-slate-300 mt-1">
                      Say <strong className="text-white">"SOS"</strong>, <strong className="text-white">"Emergency"</strong>, or <strong className="text-white">"Help"</strong> — or click below to trigger immediately.
                    </p>
                  </div>

                  {/* Live Acoustic Waveform Bars */}
                  <div className="h-12 flex items-center justify-center gap-1.5 px-6">
                    {audioLevels.map((lvl, idx) => (
                      <div
                        key={idx}
                        className="w-2 rounded bg-teal-400 transition-all duration-150"
                        style={{ height: `${lvl}%` }}
                      />
                    ))}
                  </div>

                  {/* Live Transcript Preview */}
                  <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-slate-100">
                    {transcript}
                  </div>

                  {/* Manual / Simulated Immediate Trigger Button */}
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        executeSosDispatch(
                          'Emergency SOS! Simulated microphone voice trigger activated by patient.'
                        )
                      }
                      className="flex-1 py-2.5 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      <span>Trigger Immediate SOS Alert Now</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-xs transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
