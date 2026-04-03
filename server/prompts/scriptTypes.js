export const quickActions = {
  'write-hook': {
    label: 'Write a hook...',
    systemAddendum: 'The user wants you to write just a hook (opening line) for a video. Give them 3-5 hook options, each on its own line, numbered. Make each one a different style (question, bold claim, POV, story opener, controversial take).',
  },
  'revise-script': {
    label: 'Revise this script...',
    systemAddendum: 'The user wants you to revise/improve an existing script. Identify what can be tightened, what hooks can be stronger, and rewrite the full script with improvements. Briefly note what you changed and why.',
  },
  'make-shorter': {
    label: 'Make it shorter',
    systemAddendum: 'Condense the script significantly. Cut filler, merge ideas, and tighten every sentence. Keep the core message and the hook/body/CTA structure.',
  },
  'punch-up-cta': {
    label: 'Punch up the CTA',
    systemAddendum: 'Rewrite just the CTA (call-to-action) section to be more compelling, urgent, and specific. Give 3 CTA options.',
  },
};

export const scriptFormats = [
  { value: 'short-form', label: 'Short-form (Reels/TikTok)' },
  { value: 'youtube-short', label: 'YouTube Short' },
  { value: 'long-form', label: 'Long-form' },
];

export const toneOptions = [
  'casual',
  'professional',
  'energetic',
  'witty',
  'motivational',
  'educational',
  'storytelling',
  'controversial',
];
