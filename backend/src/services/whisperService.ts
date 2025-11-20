import OpenAI from 'openai';
import axios from 'axios';
import fs from 'fs';
import FormData from 'form-data';
import { convertToWav, deleteAudioFile } from '../utils/audioConverter';

const whisperApiKey = process.env.WHISPER_API_KEY || process.env.OPENAI_API_KEY || '';
const whisperBaseUrl = process.env.WHISPER_BASE_URL || process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
const whisperModel = process.env.WHISPER_MODEL || 'whisper-1';

// Detect if we're using NanoGPT or OpenAI
const isNanoGPT = whisperBaseUrl.includes('nano-gpt.com');

// Initialize OpenAI client for OpenAI/compatible APIs
const openaiClient = new OpenAI({
  apiKey: whisperApiKey,
  baseURL: whisperBaseUrl,
});

/**
 * Transcribe audio using NanoGPT's API
 */
async function transcribeWithNanoGPT(audioFilePath: string): Promise<string> {
  try {
    const formData = new FormData();
    formData.append('audio', fs.createReadStream(audioFilePath));
    formData.append('model', whisperModel);
    formData.append('language', 'en');

    const response = await axios.post(
      'https://nano-gpt.com/api/transcribe',
      formData,
      {
        headers: {
          'x-api-key': whisperApiKey,
          ...formData.getHeaders(),
        },
      }
    );

    // NanoGPT returns: { text: "transcription here" }
    return response.data.text || response.data.transcription || '';
  } catch (error) {
    console.error('NanoGPT transcription error:', error);
    if (axios.isAxiosError(error)) {
      console.error('Response data:', error.response?.data);
      console.error('Response status:', error.response?.status);
    }
    throw error;
  }
}

/**
 * Transcribe audio using OpenAI's API
 */
async function transcribeWithOpenAI(audioFilePath: string): Promise<string> {
  const transcription = await openaiClient.audio.transcriptions.create({
    file: fs.createReadStream(audioFilePath),
    model: whisperModel,
    language: 'en',
  });

  return transcription.text;
}

/**
 * Transcribe audio file using Whisper API (supports both OpenAI and NanoGPT)
 */
export async function transcribeAudio(audioFilePath: string): Promise<string> {
  let convertedFilePath: string | null = null;

  try {
    console.log(`📝 Transcribing audio file: ${audioFilePath}`);
    console.log(`🔧 Using ${isNanoGPT ? 'NanoGPT' : 'OpenAI'} Whisper API`);
    console.log(`🎯 Model: ${whisperModel}`);

    let fileToTranscribe = audioFilePath;

    // NanoGPT doesn't support WebM - convert to WAV first
    if (isNanoGPT && (audioFilePath.endsWith('.webm') || audioFilePath.includes('webm'))) {
      console.log(`⚠️  NanoGPT doesn't support WebM format. Converting to WAV...`);
      convertedFilePath = await convertToWav(audioFilePath);
      fileToTranscribe = convertedFilePath;
    }

    let transcriptionText: string;

    if (isNanoGPT) {
      transcriptionText = await transcribeWithNanoGPT(fileToTranscribe);
    } else {
      transcriptionText = await transcribeWithOpenAI(fileToTranscribe);
    }

    console.log(`✅ Transcription completed: "${transcriptionText.substring(0, 50)}..."`);

    // Clean up converted file if it was created
    if (convertedFilePath) {
      await deleteAudioFile(convertedFilePath);
    }

    return transcriptionText;
  } catch (error) {
    console.error('Error transcribing audio:', error);

    // Log more details for debugging
    if (error instanceof Error) {
      console.error('Error details:', error.message);
    }

    // Clean up converted file on error
    if (convertedFilePath) {
      await deleteAudioFile(convertedFilePath);
    }

    throw new Error('Failed to transcribe audio. Please check your Whisper API configuration.');
  }
}
