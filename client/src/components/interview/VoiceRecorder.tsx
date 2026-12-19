import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Play, RotateCcw, Volume2, Sparkles } from 'lucide-react';

interface VoiceRecorderProps {
  onTranscriptChange: (transcript: string) => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onTranscriptChange }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    // Check SpeechRecognition support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript((prev) => {
          const updated = (prev + ' ' + currentTranscript).trim();
          onTranscriptChange(updated);
          return updated;
        });
      };

      recognition.onerror = (err: any) => {
        console.warn('Speech Recognition Warning:', err);
      };

      recognitionRef.current = recognition;
    }
  }, [onTranscriptChange]);

  const startRecording = async () => {
    setRecordingSeconds(0);
    audioChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;

      if (recognitionRef.current) {
        recognitionRef.current.start();
      }

      setIsRecording(true);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (e) {
      alert('Microphone access denied or unsupported browser.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }

    clearInterval(timerRef.current);
    setIsRecording(false);
  };

  const resetRecording = () => {
    stopRecording();
    setTranscript('');
    setAudioUrl(null);
    setRecordingSeconds(0);
    onTranscriptChange('');
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
            <Mic className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Voice Answer Mode (AI Speech-to-Text)
          </span>
        </div>

        {isRecording && (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-mono font-bold rounded-full animate-pulse">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            REC {formatSeconds(recordingSeconds)}
          </span>
        )}
      </div>

      {/* Voice Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-rose-600/30 flex items-center gap-2 transition-all"
          >
            <Mic className="w-4 h-4" />
            <span>Start Speaking</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 transition-all"
          >
            <Square className="w-4 h-4 fill-slate-200 text-slate-200" />
            <span>Stop Recording</span>
          </button>
        )}

        {(transcript || audioUrl) && (
          <button
            type="button"
            onClick={resetRecording}
            className="px-3 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Voice</span>
          </button>
        )}
      </div>

      {/* Audio Playback Player */}
      {audioUrl && (
        <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800">
          <Volume2 className="w-4 h-4 text-rose-400 shrink-0" />
          <audio src={audioUrl} controls className="w-full h-8 outline-none" />
        </div>
      )}

      {/* Live Transcript Display */}
      {transcript && (
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-rose-400" /> Speech Transcript
          </span>
          <p className="text-xs text-slate-300 font-sans leading-relaxed">{transcript}</p>
        </div>
      )}
    </div>
  );
};
