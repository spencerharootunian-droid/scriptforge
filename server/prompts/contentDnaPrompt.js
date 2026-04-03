export function buildContentDnaAnalysisPrompt(scripts, swipeFileHooks) {
  return `You are a creator brand strategist. Analyze the following scripts and saved hooks to build a "Content DNA" profile for this creator.

## Creator's Scripts:
${scripts.map((s, i) => `### Script ${i + 1}:\n${s}`).join('\n\n')}

${swipeFileHooks.length > 0 ? `## Hooks They've Saved (swipe file):\n${swipeFileHooks.map((h, i) => `${i + 1}. "${h}"`).join('\n')}` : ''}

## Analyze and return JSON:
{
  "creatorType": "A label like 'Lifestyle Creator', 'Educator', 'Entrepreneur', 'Fitness Coach', etc.",
  "signaturePhrases": ["Recurring phrases or words this creator uses often"],
  "hookStyle": "The dominant hook pattern, e.g., 'POV: [situation]', 'Did you know...', 'Stop doing X', 'Story-based openers'",
  "toneKeywords": ["3-5 tone descriptors like 'casual', 'witty', 'motivational'"],
  "recurringThemes": ["Topics they keep returning to"],
  "contentPillars": ["3-5 main content categories"],
  "voiceSummary": "2-3 sentence description of their unique voice and what makes it distinctive",
  "ctaStyle": "How they typically close their videos"
}`;
}
