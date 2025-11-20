import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';

const execAsync = promisify(exec);

/**
 * Convert audio file to WAV format using FFmpeg
 * @param inputPath Path to input audio file
 * @returns Path to converted WAV file
 */
export async function convertToWav(inputPath: string): Promise<string> {
  const outputPath = inputPath.replace(path.extname(inputPath), '.wav');

  try {
    console.log(`🔄 Converting ${inputPath} to WAV format...`);

    // FFmpeg command to convert to WAV with standard settings
    // -i: input file
    // -ar 16000: sample rate (16kHz is good for speech recognition)
    // -ac 1: mono audio (single channel)
    // -c:a pcm_s16le: 16-bit PCM encoding
    // -y: overwrite output file if exists
    const command = `ffmpeg -i "${inputPath}" -ar 16000 -ac 1 -c:a pcm_s16le -y "${outputPath}"`;

    const { stdout, stderr } = await execAsync(command);

    // FFmpeg outputs to stderr even on success
    if (stderr && stderr.includes('error')) {
      console.error('FFmpeg stderr:', stderr);
      throw new Error('FFmpeg conversion failed');
    }

    console.log(`✅ Converted to WAV: ${outputPath}`);

    // Verify the output file exists and has content
    const stats = await fs.stat(outputPath);
    if (stats.size === 0) {
      throw new Error('Converted file is empty');
    }

    return outputPath;
  } catch (error) {
    console.error('Error converting audio:', error);

    // Clean up output file if it was created
    try {
      await fs.unlink(outputPath);
    } catch (unlinkError) {
      // Ignore if file doesn't exist
    }

    throw new Error(`Failed to convert audio file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Delete audio file and log any errors
 * @param filePath Path to file to delete
 */
export async function deleteAudioFile(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
    console.log(`🗑️  Deleted: ${filePath}`);
  } catch (error) {
    console.error(`Failed to delete ${filePath}:`, error);
  }
}
