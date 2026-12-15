const VULGAR_TERMS = [
  'fuck', 'shit', 'bitch', 'asshole', 'cunt', 'dick', 'cock', 'pussy', 
  'bastard', 'slut', 'whore', 'nude', 'naked', 'porn', 'sex', 'fag', 'penis', 'vagina'
];

export const sanitizeText = (text: string): string => {
  if (!text) return '';
  let sanitized = text;

  VULGAR_TERMS.forEach((term) => {
    const regex = new RegExp(`\\b${term}\\b`, 'gi');
    sanitized = sanitized.replace(regex, '[REDACTED]');
  });

  return sanitized.trim();
};

