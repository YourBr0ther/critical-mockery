import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { transcribeAudio } from '../services/whisperService';
import { scoreInsult } from '../services/llmService';

const router = express.Router();

// Configure multer for audio uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'insult-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    // Accept audio files
    const allowedMimes = [
      'audio/webm',
      'audio/mpeg',
      'audio/mp4',
      'audio/wav',
      'audio/ogg',
      'video/webm', // Chrome records as video/webm sometimes
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Please upload an audio file.'));
    }
  },
});

/**
 * POST /api/score-insult
 * Upload audio file, transcribe it, and get an insult score
 */
router.post('/score-insult', upload.single('audio'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No audio file uploaded' });
      return;
    }

    console.log(`🎤 Received audio file: ${req.file.filename}`);

    // Transcribe the audio
    const transcription = await transcribeAudio(req.file.path);

    // Score the insult
    const result = await scoreInsult(transcription);

    // Clean up the uploaded file
    await fs.unlink(req.file.path);

    // Return the results
    res.json({
      success: true,
      transcription,
      ...result,
    });
  } catch (error) {
    console.error('Error processing insult:', error);

    // Clean up the file if it exists
    if (req.file?.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to process insult',
    });
  }
});

/**
 * POST /api/score-text
 * Score a text insult without audio
 */
router.post('/score-text', async (req: Request, res: Response) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Text is required' });
      return;
    }

    console.log(`📝 Scoring text insult: "${text.substring(0, 50)}..."`);

    // Score the insult
    const result = await scoreInsult(text);

    res.json({
      success: true,
      transcription: text,
      ...result,
    });
  } catch (error) {
    console.error('Error scoring text:', error);

    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to score insult',
    });
  }
});

export { router as scoreInsultRouter };
