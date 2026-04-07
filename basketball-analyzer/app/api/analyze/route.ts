import { NextResponse } from 'next/server';

export const maxDuration = 60; // Allow enough time for Google Search Grounding to complete

export async function POST(req: Request) {
  try {
    const { teamA, teamB } = await req.json();

    if (!teamA || !teamB) {
      return NextResponse.json({ error: 'Please provide both teams.' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Server misconfiguration: Missing GEMINI_API_KEY environment variable.' }, { status: 500 });
    }

    const systemPrompt = `You are a professional basketball betting analyst and scout. Your job is to analyze the upcoming or hypothetical matchup between ${teamA} (Home) and ${teamB} (Away).
You must use Google Search to find the latest real-time information.
Focus on:
1. H2H History (Recent matchups).
2. Current Form (Last 5-10 games performance, win streaks, etc).
3. Season Context (Playoff positioning, injuries, rest day advantages, back-to-backs).

Output format: You must strictly return a JSON object (do not wrap in markdown code blocks, just raw JSON) with the following structure:
{
  "predictedWinner": "Name of the winning team",
  "confidenceScore": 75, // integer percentage 0-100
  "keyFactors": ["bullet point 1", "bullet point 2"],
  "markdownBreakdown": "A highly detailed markdown formatted report using headers, bold text, and bullet lists explaining the exact reasoning behind the prediction."
}`;

    const requestBody = {
      model: "models/gemini-1.5-pro",
      systemInstruction: {
        parts: [{ text: "You are a sports analyst. Strictly output valid JSON." }]
      },
      contents: [
        {
          role: "user",
          parts: [{ text: systemPrompt }]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json" // Try forcing JSON if supported, otherwise rely on system prompt
      },
      tools: [
        {
          googleSearch: {} // Enables Google Search Grounding
        }
      ]
    };

    const response = await fetch(\`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=\${apiKey}\`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Gemini API Error:', errorData);
      return NextResponse.json({ error: 'Failed to contact Gemini API.' }, { status: response.status });
    }

    const data = await response.json();
    const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!candidateText) {
       return NextResponse.json({ error: 'Empty response from Gemini API.' }, { status: 500 });
    }
    
    // Parse the JSON
    let parsedData;
    try {
      parsedData = JSON.parse(candidateText.trim());
    } catch (e) {
      console.warn("Failed to parse direct JSON, attempting to extract from markdown blocks.");
      // Fallback: Gemini sometimes outputs \`\`\`json { ... } \`\`\` despite instructions
      const match = candidateText.match(/\`\`\`(json)?([\s\S]*?)\`\`\`/);
      if (match && match[2]) {
         parsedData = JSON.parse(match[2].trim());
      } else {
         throw new Error("Could not parse AI response as JSON.");
      }
    }

    return NextResponse.json(parsedData);

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'An internal server error occurred.' }, { status: 500 });
  }
}
