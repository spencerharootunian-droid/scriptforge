export function buildHookScoringPrompt(hookText) {
  return `You are an expert short-form video hook analyst. Your job is to score video hooks on their ability to stop the scroll and compel viewers to keep watching.

## Hook to Analyze:
"${hookText}"

## Score this hook from 1-10 based on:
- **Curiosity gap**: Does it create a question the viewer needs answered?
- **Emotional punch**: Does it trigger an immediate emotion (shock, intrigue, humor, outrage, relatability)?
- **Specificity**: Is it specific enough to feel real/credible, not generic?
- **Speed**: Can it be delivered in under 3 seconds?
- **Pattern interrupt**: Does it break the viewer's mindless scrolling pattern?

## Response Format (JSON):
{
  "score": number (1-10),
  "feedback": "2-3 sentences explaining what works and what could be stronger",
  "strengths": ["1-2 specific strengths"],
  "weaknesses": ["1-2 specific weaknesses or areas to improve"],
  "suggestions": [
    "Rewritten hook option 1",
    "Rewritten hook option 2",
    "Rewritten hook option 3"
  ]
}`;
}
