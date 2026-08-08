import { describe, it, expect } from 'vitest';
import { checkContentModeration } from '../utils/moderation';

describe('Content Safety & Moderation Utility', () => {
  it('should allow clean text without banned terms', () => {
    const result = checkContentModeration('Bonjour tout le monde ! Bienvenue sur CTSA Family.');
    expect(result.isClean).toBe(true);
    expect(result.forbiddenWord).toBeUndefined();
  });

  it('should detect banned inappropriate keywords', () => {
    const result = checkContentModeration('Attention, ceci est une arnaque !');
    expect(result.isClean).toBe(false);
    expect(result.forbiddenWord).toBe('arnaque');
    expect(result.reason).toContain('CTSA Family');
  });

  it('should handle empty input gracefully', () => {
    const result = checkContentModeration('');
    expect(result.isClean).toBe(true);
  });
});
