import { Profile, validateProfile, Personal } from '@/lib/schemas/profile';
import {
  extractContactInfo,
  groupBySections,
  splitIntoLines,
  parseEducation,
  parseExperience,
  parseProjects,
  parseSkills,
  parseCertifications,
  parseAchievements,
} from '@/lib/resume/section-parser';

/**
 * Extract name from the first few lines of the resume
 * Heuristics: First non-empty line that looks like a name (2-4 words, proper case)
 */
function extractName(text: string): string | null {
  const lines = splitIntoLines(text);

  for (const line of lines.slice(0, 10)) {
    // Skip lines with common non-name keywords
    if (/summary|profile|objective|education|experience|skills|contact|email|phone|linkedin|github|@|\d{3}/i.test(line)) {
      continue;
    }

    // Check if it looks like a name (2-4 words, each capitalized)
    const words = line.split(/\s+/).filter(w => w.length > 0);
    if (words.length >= 2 && words.length <= 4) {
      const allCapitalized = words.every(w => /^[A-Z][a-z]+/.test(w) || /^[A-Z]\.$/.test(w));
      if (allCapitalized) {
        return line;
      }
    }
  }

  return null;
}

/**
 * Extract headline/professional title from resume
 */
function extractHeadline(text: string): string | null {
  const lines = splitIntoLines(text);

  // Look in first 15 lines for a headline
  for (const line of lines.slice(0, 15)) {
    // Skip name-like lines
    if (extractName(text) === line) continue;

    // Look for title-like patterns
    const titleKeywords = [
      'engineer', 'developer', 'designer', 'manager', 'analyst', 'architect',
      'consultant', 'specialist', 'lead', 'principal', 'senior', 'junior',
      'frontend', 'backend', 'fullstack', 'full-stack', 'mobile', 'web',
      'software', 'data', 'devops', 'cloud', 'security', 'ml', 'ai',
      'product', 'project', 'qa', 'test', 'automation', 'sre',
    ];

    const lower = line.toLowerCase();
    if (titleKeywords.some(kw => lower.includes(kw)) && line.length > 5 && line.length < 100) {
      // Check it's not a full sentence
      if (!/[.!?]$/.test(line.trim())) {
        return line;
      }
    }
  }

  return null;
}

/**
 * Parse about/summary section
 */
function parseAbout(lines: string[]): string | undefined {
  if (lines.length === 0) return undefined;

  // Join all lines and clean up
  const about = lines.join(' ').trim();

  // If it's too short or too long, might not be a real summary
  if (about.length < 20 || about.length > 2000) return undefined;

  return about;
}

/**
 * Main parsing function - converts raw resume text into structured Profile
 */
export function parseResumeText(text: string): Profile {
  const lines = splitIntoLines(text);
  const sections = groupBySections(lines);
  const contactInfo = extractContactInfo(text);

  // Extract name and headline from the full text (before sections)
  const name = extractName(text) || 'Unknown Name';
  const headline = extractHeadline(text) || undefined;

  // Build personal info
  const personal: Personal = {
    name,
    headline,
    email: contactInfo.email || undefined,
    phone: contactInfo.phone || undefined,
    location: contactInfo.location || undefined,
    linkedin: contactInfo.linkedin || undefined,
    github: contactInfo.github || undefined,
    website: contactInfo.website || undefined,
  };

  // Parse each section
  const about = parseAbout(sections.about);
  const education = parseEducation(sections.education);
  const experience = parseExperience(sections.experience);
  const projects = parseProjects(sections.projects);
  const skills = parseSkills(sections.skills);
  const certifications = parseCertifications(sections.certifications);
  const achievements = parseAchievements(sections.achievements);

  // Build profile
  const profile: Profile = {
    personal,
    about,
    education,
    experience,
    skills,
    professionalSkills: skills, // Same as skills for now, could be differentiated
    projects,
    certifications,
    achievements,
  };

  // Validate and return (will throw if invalid)
  const result = validateProfile(profile);
  if (!result.success) {
    console.warn('Profile validation warnings:', result.error.issues);
    // Return anyway - validation is for catching major issues
  }

  return profile;
}

/**
 * Optional: AI-enhanced parsing (placeholder for future extension)
 * This would be implemented behind an interface and require an API key
 */
export interface AIParser {
  parse(text: string): Promise<Profile>;
}

// Export a factory for optional AI parsing
export function createAIParser(apiKey: string): AIParser | null {
  // Placeholder - would implement actual AI parsing here
  // For now, return null to indicate not available
  if (apiKey) return null;
  return null;
}