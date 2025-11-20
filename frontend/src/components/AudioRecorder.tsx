import { useState, useRef } from 'react';
import axios from 'axios';
import './AudioRecorder.css';

interface AudioRecorderProps {
  onResult: (result: InsultResult) => void;
  onError: (error: string) => void;
}

export interface InsultResult {
  transcription: string;
  score: number;
  damageModifier: string;
  commentary: string;
  breakdown: {
    creativity: number;
    wit: number;
    dndFlavor: number;
    delivery: number;
  };
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const MAX_RECORDING_TIME = 120; // 2 minutes in seconds

export function AudioRecorder({ onResult, onError }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await uploadAudio(audioBlob);

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          const newTime = prev + 1;
          if (newTime >= MAX_RECORDING_TIME) {
            stopRecording();
          }
          return newTime;
        });
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
      onError('Failed to access microphone. Please grant microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const uploadAudio = async (audioBlob: Blob) => {
    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'insult.webm');

      const response = await axios.post(`${API_BASE_URL}/score-insult`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        onResult(response.data);
      } else {
        onError(response.data.error || 'Failed to process insult');
      }
    } catch (error) {
      console.error('Error uploading audio:', error);
      onError('Failed to upload audio. Please check your connection and try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="audio-recorder">
      {!isRecording && !isProcessing && (
        <button className="record-button" onClick={startRecording}>
          <div className="d20-icon">🎲</div>
          <span>Begin Your Mockery</span>
        </button>
      )}

      {isRecording && (
        <div className="recording-controls">
          <div className="recording-indicator">
            <span className="pulse"></span>
            <span>Recording...</span>
          </div>
          <div className="timer">{formatTime(recordingTime)} / {formatTime(MAX_RECORDING_TIME)}</div>
          <button className="stop-button" onClick={stopRecording}>
            Stop & Submit
          </button>
        </div>
      )}

      {isProcessing && (
        <div className="processing">
          <div className="spinner"></div>
          <p>Consulting the bardic college...</p>
          <p className="processing-subtitle">Transcribing and scoring your vicious mockery</p>
        </div>
      )}
    </div>
  );
}
