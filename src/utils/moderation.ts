// Moderation and Content Safety Utility for CTSA Family

const BANNED_TERMS = [
  'insulte',
  'vulgaire',
  'porno',
  'pornographie',
  'haine',
  'raciste',
  'racisme',
  'violence',
  'armement',
  'drogue',
  'arnaque',
  'scam',
  'phishing',
  'hack_illegal',
  'terrorisme',
];

export interface ModerationResult {
  isClean: boolean;
  forbiddenWord?: string;
  reason?: string;
}

export function checkContentModeration(text: string): ModerationResult {
  if (!text) return { isClean: true };

  const lower = text.toLowerCase();
  for (const term of BANNED_TERMS) {
    if (lower.includes(term)) {
      return {
        isClean: false,
        forbiddenWord: term,
        reason: `Contenu non conforme aux règles de la communauté CTSA Family (Mot détecté : "${term}")`,
      };
    }
  }

  return { isClean: true };
}

// Local storage helper for content reports
export interface ContentReport {
  id: string;
  targetId: string;
  targetType: 'post' | 'marketplace' | 'comment' | 'user' | 'message';
  reportedBy: string;
  reason: string;
  timestamp: string;
}

export function reportContent(report: Omit<ContentReport, 'id' | 'timestamp'>): void {
  try {
    const existing: ContentReport[] = JSON.parse(localStorage.getItem('ctsa_reports') || '[]');
    const newReport: ContentReport = {
      ...report,
      id: `rep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    existing.unshift(newReport);
    localStorage.setItem('ctsa_reports', JSON.stringify(existing));
  } catch (err) {
    console.error('Failed to save report:', err);
  }
}
