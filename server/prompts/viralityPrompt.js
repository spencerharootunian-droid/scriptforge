export function buildViralityPrompt(transcript, caption, platform) {
  return `You are a viral content analyst specializing in short-form video on ${platform || 'social media'}.

Analyze the following video transcript and caption to explain WHY this content went viral or has viral potential.

## Transcript:
${transcript}

## Caption:
${caption || '(no caption provided)'}

## Your Analysis Must Include:

1. **Virality Score** (1-10): Rate the overall viral potential
2. **Hook Strength** (1-10): How effective is the opening line/moment at stopping the scroll?
3. **Pacing** (1-10): How well does the content maintain attention throughout?
4. **Emotional Triggers**: What emotions does this content tap into? (curiosity, fear, humor, outrage, aspiration, relatability, etc.)
5. **CTA Effectiveness** (1-10): How well does it drive engagement (comments, shares, saves)?
6. **Trend Alignment**: Does it leverage any current trends, formats, or cultural moments?
7. **Key Takeaways**: 2-3 bullet points on what makes this content work that a creator could replicate

## Response Format:
Respond in JSON format:
{
  "viralityScore": number,
  "hookStrength": number,
  "pacing": number,
  "ctaEffectiveness": number,
  "emotionalTriggers": ["string"],
  "trendAlignment": "string",
  "keyTakeaways": ["string"],
  "summary": "2-3 sentence summary of why this content works"
}`;
}
