import { NextRequest, NextResponse } from 'next/server';


import OpenAI from 'openai';

const geminiClient = new OpenAI({
  apiKey: process.env.GOOGLE_AI_API_KEY,
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/'
});

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();
    
    if (!text) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 });
    }

    console.log('📝 Input text for LaTeX generation:', {
      text: text,
      length: text.length
    });

    console.log('🤖 Starting LaTeX generation with gemini-1.5-flash...');

    const completion = await geminiClient.chat.completions.create({
      model: 'gemini-1.5-flash',
      messages: [
        {
          role: 'system',
          content: 'You are a LaTeX expert. Convert the following text to clean, valid LaTeX code. Only output the LaTeX code, no explanations or markdown formatting.'
        },
        {
          role: 'user',
          content: text
        }
      ],
      max_tokens: 500,
      temperature: 0.1
    });

    const latex = completion.choices[0].message.content || '';

    console.log('✅ LaTeX generation completed:', {
      latex: latex,
      length: latex.length
    });

    return NextResponse.json({ latex });
  } catch (error) {
    console.error('LaTeX generation error:', error);
    return NextResponse.json(
      { error: 'LaTeX generation failed' },
      { status: 500 }
    );
  }
}
