const TECH_DICTIONARY = [
  'javascript', 'typescript', 'react', 'next.js', 'nextjs', 'node.js', 'nodejs',
  'express', 'python', 'fastapi', 'django', 'flask', 'java', 'spring', 'go',
  'postgresql', 'postgres', 'mysql', 'mongodb', 'sqlite', 'redis', 'graphql',
  'rest', 'rest api', 'docker', 'kubernetes', 'aws', 'gcp', 'azure', 'git',
  'ci/cd', 'github actions', 'tailwind', 'tailwind css', 'html', 'css', 'sql',
  'prisma', 'jwt', 'oauth', 'websockets', 'linux', 'testing', 'jest', 'vitest',
  'playwright', 'microservices', 'agile', 'system design', 'machine learning',
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'will', 'have',
  'has', 'are', 'was', 'were', 'been', 'being', 'about', 'into', 'more', 'than',
  'also', 'work', 'team', 'experience', 'using', 'build', 'building', 'role',
  'strong', 'skills', 'ability', 'years', 'knowledge', 'preferred', 'required',
]);

function extractKeywords(text) {
  const lower = String(text || '').toLowerCase();
  const found = new Set();

  for (const term of TECH_DICTIONARY) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(lower)) {
      found.add(term);
    }
  }

  // Supplement with significant domain tokens if dictionary matches are sparse
  const words = lower.match(/[a-z][a-z0-9.+#/-]{2,}/g) || [];
  for (const word of words) {
    if (!STOP_WORDS.has(word) && found.size < 25) {
      if (TECH_DICTIONARY.includes(word)) {
        found.add(word);
      }
    }
  }

  return [...found];
}

/**
 * Compare resume text against a job description and return ATS score + keyword breakdown.
 */
export function analyzeResumeAgainstJob(resumeText, jobDescription) {
  const jobKeywords = extractKeywords(jobDescription);
  const resumeLower = String(resumeText || '').toLowerCase();

  if (jobKeywords.length === 0) {
    // Fallback to general word overlap when job description lacks known tech keywords
    const jdWords = [...new Set((String(jobDescription).toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => !STOP_WORDS.has(w)))].slice(0, 20);
    const matched = jdWords.filter((w) => resumeLower.includes(w));
    const missing = jdWords.filter((w) => !resumeLower.includes(w));
    const score = jdWords.length ? Math.round((matched.length / jdWords.length) * 100) : 0;
    return { matchScore: score, matchedKeywords: matched, missingKeywords: missing };
  }

  const matchedKeywords = [];
  const missingKeywords = [];

  for (const kw of jobKeywords) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(resumeLower)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  const matchScore = Math.round((matchedKeywords.length / jobKeywords.length) * 100);
  return { matchScore, matchedKeywords, missingKeywords };
}
