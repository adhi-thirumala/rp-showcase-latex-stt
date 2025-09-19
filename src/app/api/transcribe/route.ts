import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    console.log('📁 Audio file received:', {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified
    });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    console.log('🎤 Starting transcription with Whisper...');
    
    // Determine the best file extension based on input
    let fileExtension = 'wav';
    if (file.type.includes('wav')) {
      fileExtension = 'wav';
    } else if (file.type.includes('wave')) {
      fileExtension = 'wav';
    } else if (file.type.includes('mp3')) {
      fileExtension = 'mp3';
    } else if (file.type.includes('mp4')) {
      fileExtension = 'mp4';
    } else if (file.type.includes('webm')) {
      fileExtension = 'webm';
    }
    
    const fileName = `temp_audio.${fileExtension}`;
    const tempPath = path.join(process.cwd(), fileName);
    const outputPath = path.join(process.cwd(), 'transcription.txt');
    
    console.log(`🔄 Saving audio to temp file: ${fileName}`);
    
    // Write buffer to temporary file
    fs.writeFileSync(tempPath, buffer);
    
    try {
      console.log('🎤 Running Whisper transcription directly on audio file...');
      
      // Run Whisper transcription directly on the audio file
      const { stdout, stderr } = await execAsync(`whisper "${tempPath}" --model small --output_format txt --output_dir "${process.cwd()}"`);
      
      console.log('Whisper output:', stdout);
      if (stderr) console.log('Whisper stderr:', stderr);
      
      // Read the transcription result
      let transcription = '';
      if (fs.existsSync(outputPath)) {
        transcription = fs.readFileSync(outputPath, 'utf8').trim();
      } else {
        // Try to find the output file with different naming
        const possibleFiles = fs.readdirSync(process.cwd()).filter(f => f.includes('temp_audio') && f.endsWith('.txt'));
        if (possibleFiles.length > 0) {
          transcription = fs.readFileSync(path.join(process.cwd(), possibleFiles[0]), 'utf8').trim();
        }
      }
      
      if (!transcription) {
        throw new Error('No transcription output found');
      }
      
      console.log('✅ Transcription completed:', {
        text: transcription,
        length: transcription.length
      });
      
      return NextResponse.json({ text: transcription });
    } finally {
      // Clean up temporary files
      const filesToCleanup = [
        tempPath,
        outputPath,
        ...fs.readdirSync(process.cwd()).filter(f => f.includes('temp_audio') && f.endsWith('.txt'))
      ];
      
      filesToCleanup.forEach(filePath => {
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`🗑️ Cleaned up: ${path.basename(filePath)}`);
          }
        } catch (cleanupError) {
          console.warn(`⚠️ Failed to clean up ${filePath}:`, cleanupError);
        }
      });
    }
  } catch (error) {
    console.error('Transcription error:', error);
    return NextResponse.json(
      { error: 'Transcription failed' },
      { status: 500 }
    );
  }
}
