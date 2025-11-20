import OpenAI from 'openai';

// Interface for the scoring result
export interface InsultScore {
  score: number; // 1-10
  damageModifier: string; // e.g., "1d4+2" or "1d6+2"
  commentary: string; // AI's witty commentary on the insult
  breakdown: {
    creativity: number;
    wit: number;
    dndFlavor: number;
    delivery: number;
  };
}

// Initialize OpenAI client (works with OpenAI-compatible APIs)
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
  baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
});

const model = process.env.LLM_MODEL || 'gpt-3.5-turbo';

/**
 * Score an insult using an LLM with D&D-themed analysis
 */
export async function scoreInsult(insultText: string): Promise<InsultScore> {
  const prompt = `You are a wise and witty bard from the College of Lore, an expert in the art of Vicious Mockery.
A would-be insulter has delivered the following insult, and you must judge its effectiveness:

"${insultText}"

Analyze this insult and provide a score from 1-10 based on:
- Creativity and originality (1-10)
- Wit and cleverness (1-10)
- D&D flavor and appropriateness (1-10)
- Overall delivery and impact (1-10)

Calculate the overall score as the average of these four categories.

Then, provide:
1. A brief, witty commentary (2-3 sentences max) on the insult in the voice of a snarky bard
2. The breakdown scores for each category

Respond ONLY with valid JSON in this exact format:
{
  "score": <overall score 1-10>,
  "creativity": <1-10>,
  "wit": <1-10>,
  "dndFlavor": <1-10>,
  "delivery": <1-10>,
  "commentary": "<your witty commentary here>"
}`;

  try {
    const response = await client.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: 'You are a D&D bard judging insults for Vicious Mockery effectiveness. Respond only with valid JSON.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 500,
    });

    const content = response.choices[0]?.message?.content?.trim() || '{}';

    // Try to extract JSON from the response
    let jsonMatch = content.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);

    const overallScore = Math.round(parsed.score || 5);

    // Calculate damage modifier based on score
    const damageModifier = calculateDamageModifier(overallScore);

    return {
      score: overallScore,
      damageModifier,
      commentary: parsed.commentary || 'The bard seems speechless...',
      breakdown: {
        creativity: Math.round(parsed.creativity || 5),
        wit: Math.round(parsed.wit || 5),
        dndFlavor: Math.round(parsed.dndFlavor || 5),
        delivery: Math.round(parsed.delivery || 5),
      },
    };
  } catch (error) {
    console.error('Error scoring insult:', error);

    // Return a fallback score
    return {
      score: 5,
      damageModifier: '1d4',
      commentary: 'The bardic judges are currently... indisposed. Your insult has been noted.',
      breakdown: {
        creativity: 5,
        wit: 5,
        dndFlavor: 5,
        delivery: 5,
      },
    };
  }
}

/**
 * Calculate the damage modifier based on the insult score
 */
function calculateDamageModifier(score: number): string {
  if (score <= 3) {
    return '1d4'; // Basic Vicious Mockery
  } else if (score <= 6) {
    return '1d4+1'; // Decent insult
  } else if (score <= 8) {
    return '1d4+2'; // Good insult
  } else {
    return '1d6+2'; // Critical Mockery!
  }
}
