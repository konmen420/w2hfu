/**
 * Section parser for resume text
 * Detects common resume sections and extracts their content
 */

// Common section headers in resumes
export const SECTION_KEYWORDS = {
  about: [
    'summary',
    'profile',
    'objective',
    'about me',
    'about',
    'professional summary',
    'career summary',
    'career objective',
  ],
  education: [
    'education',
    'academic background',
    'academics',
    'qualifications',
    'educational background',
  ],
  experience: [
    'experience',
    'work experience',
    'employment',
    'work history',
    'professional experience',
    'career history',
    'internships',
    'internship',
  ],
  projects: [
    'projects',
    'personal projects',
    'academic projects',
    'key projects',
    'notable projects',
    'selected projects',
  ],
  skills: [
    'skills',
    'technical skills',
    'technologies',
    'tech stack',
    'programming languages',
    'tools',
    'frameworks',
    'languages and tools',
  ],
  certifications: [
    'certifications',
    'certificates',
    'licenses',
    'credentials',
    'certifications & licenses',
  ],
  achievements: [
    'achievements',
    'awards',
    'honors',
    'accomplishments',
    'recognitions',
    'achievements & awards',
  ],
  contact: [
    'contact',
    'contact information',
    'personal details',
  ],
} as const;

export type SectionType = keyof typeof SECTION_KEYWORDS;

/**
 * Normalize text for comparison
 */
function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ');
}

/**
 * Check if a line is a section header
 */
export function detectSection(line: string): SectionType | null {
  const normalized = normalize(line);

  // Skip very long lines (not headers)
  if (normalized.length > 50) return null;

  // Skip lines that look like bullet points or sentences
  if (/^[\-\*•]\s/.test(line.trim())) return null;
  if (/^\d+[\.\)]\s/.test(line.trim())) return null;

  for (const [section, keywords] of Object.entries(SECTION_KEYWORDS)) {
    for (const keyword of keywords) {
      if (normalized === normalize(keyword) || normalized.startsWith(normalize(keyword) + ' ') || normalized.endsWith(' ' + normalize(keyword))) {
        return section as SectionType;
      }
    }
  }

  return null;
}

/**
 * Split text into lines and clean them
 */
export function splitIntoLines(text: string): string[] {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);
}

/**
 * Group lines by detected sections
 */
export function groupBySections(lines: string[]): Record<SectionType, string[]> {
  const sections: Record<SectionType, string[]> = {
    about: [],
    education: [],
    experience: [],
    projects: [],
    skills: [],
    certifications: [],
    achievements: [],
    contact: [],
  };

  let currentSection: SectionType | null = null;

  for (const line of lines) {
    const detected = detectSection(line);
    if (detected) {
      currentSection = detected;
      continue;
    }

    if (currentSection) {
      sections[currentSection].push(line);
    }
  }

  return sections;
}

/**
 * Extract contact information from text using regex patterns
 */
export function extractContactInfo(text: string): Partial<{
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  website: string;
  location: string;
}> {
  const result: Record<string, string> = {};

  // Email
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) result.email = emailMatch[0];

  // Phone (various formats)
  const phoneMatch = text.match(
    /(?:\+?1[-.\s]?)?(?:\(?[0-9]{3}\)?[-.\s]?)?[0-9]{3}[-.\s]?[0-9]{4}/
  );
  if (phoneMatch) result.phone = phoneMatch[0].trim();

  // LinkedIn
  const linkedinMatch = text.match(
    /(?:linkedin\.com\/in\/|linkedin\.com\/pub\/)[a-zA-Z0-9\-_%]+/i
  );
  if (linkedinMatch) {
    result.linkedin = linkedinMatch[0].startsWith('http')
      ? linkedinMatch[0]
      : `https://${linkedinMatch[0]}`;
  }

  // GitHub
  const githubMatch = text.match(/github\.com\/[a-zA-Z0-9\-_]+/i);
  if (githubMatch) {
    result.github = githubMatch[0].startsWith('http')
      ? githubMatch[0]
      : `https://${githubMatch[0]}`;
  }

  // Website/Portfolio
  const websiteMatch = text.match(
    /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9\-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?/
  );
  if (websiteMatch && !websiteMatch[0].includes('linkedin') && !websiteMatch[0].includes('github')) {
    result.website = websiteMatch[0].startsWith('http')
      ? websiteMatch[0]
      : `https://${websiteMatch[0]}`;
  }

  // Location (city, state or city, country)
  const locationMatch = text.match(
    /[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*,\s*[A-Z]{2}|[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*,\s*[A-Z][a-z]+/
  );
  if (locationMatch) result.location = locationMatch[0];

  return result;
}

/**
 * Parse education entries from section lines
 */
export function parseEducation(lines: string[]): Array<{
  institution: string;
  degree?: string;
  field?: string;
  startDate?: string;
  endDate?: string;
  score?: string;
}> {
  const entries: Array<{
    institution: string;
    degree?: string;
    field?: string;
    startDate?: string;
    endDate?: string;
    score?: string;
  }> = [];

  let current: Partial<{
    institution: string;
    degree: string;
    field: string;
    startDate: string;
    endDate: string;
    score: string;
  }> = {};

  const dateRegex = /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\d{4}\s*[-–]\s*\d{4}|\d{1,2}\/\d{4}|\d{4}/gi;
  const degreeKeywords = ['bachelor', 'master', 'phd', 'doctorate', 'associate', 'diploma', 'certificate', 'b\.?s\.?', 'm\.?s\.?', 'b\.?a\.?', 'm\.?a\.?', 'b\.?tech', 'm\.?tech', 'mba'];

  for (const line of lines) {
    // Check if line contains a date (likely a new entry)
    const hasDate = dateRegex.test(line);
    const isContinuation = /(?:gpa|cgpa|score|grade)/i.test(line);

    // Only create new entry if we have a date AND already have an institution
    // AND the line doesn't look like a continuation (GPA, score, etc)
    if (hasDate && current.institution && !isContinuation) {
      // Save previous entry
      entries.push(current as typeof entries[0]);
      current = {};
    }

    // Detect degree
    const lowerLine = line.toLowerCase();
    for (const keyword of degreeKeywords) {
      if (lowerLine.includes(keyword)) {
        current.degree = line;
        break;
      }
    }

    // Detect institution (often the first substantial line)
    // Only set institution if it looks like a school name
    if (!current.institution && line.length > 3 && !hasDate && !isContinuation) {
      if (/university|college|institute|school|academy/i.test(line)) {
        current.institution = line;
      } else if (!current.degree && line.split(' ').length <= 6 && !/^\d/.test(line)) {
        // Might be institution name (not starting with a number)
        current.institution = line;
      }
    }

    // Extract dates
    const dates = line.match(dateRegex);
    if (dates) {
      if (!current.startDate) current.startDate = dates[0];
      if (dates.length > 1 && !current.endDate) current.endDate = dates[1];
      else if (dates.length === 1 && !current.endDate) current.endDate = dates[0];
    }

    // Extract GPA/Score
    const gpaMatch = line.match(/(?:gpa|cgpa|score|grade)[:\s]*([0-9.]+)/i);
    if (gpaMatch) current.score = gpaMatch[1];
  }

  // Don't forget the last entry
  if (current.institution) {
    entries.push(current as typeof entries[0]);
  }

  return entries.filter(e => e.institution);
}

/**
 * Parse experience entries from section lines
 */
export function parseExperience(lines: string[]): Array<{
  company: string;
  role?: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  description: string[];
}> {
  const entries: Array<{
    company: string;
    role?: string;
    startDate?: string;
    endDate?: string;
    location?: string;
    description: string[];
  }> = [];

  let current: Partial<{
    company: string;
    role: string;
    startDate: string;
    endDate: string;
    location: string;
    description: string[];
  }> = { description: [] as string[] };

  const dateRegex = /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\d{4}\s*[-–]\s*\d{4}|\d{1,2}\/\d{4}|\d{4}/gi;
  const presentRegex = /present|current|now/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const hasDate = dateRegex.test(line) || presentRegex.test(line);

    // Check if this looks like a new job entry (has date or is a company-like line after a date)
    if (hasDate && (current.company || current.role)) {
      // Save previous
      if (current.company || current.role) {
        entries.push(current as typeof entries[0]);
      }
      current = { description: [] as string[] };
    }

    // Detect role (often comes before company or on same line)
    if (!current.role && !hasDate && line.length > 2) {
      // Check if next line has a date (role + company pattern)
      const nextLine = lines[i + 1];
      if (nextLine && (dateRegex.test(nextLine) || /[A-Z][a-z]+/.test(nextLine))) {
        // This could be a role
        current.role = line;
        continue;
      }
    }

    // Detect company
    if (!current.company && !hasDate && !current.role) {
      if (line.length > 2 && line.split(' ').length <= 8) {
        current.company = line;
        continue;
      }
    }

    // Extract dates
    const dates = line.match(dateRegex);
    if (dates) {
      if (!current.startDate) current.startDate = dates[0];
      if (dates.length > 1 && !current.endDate) current.endDate = dates[1];
      else if (!current.endDate) current.endDate = dates[0];
    }

    if (presentRegex.test(line) && !current.endDate) {
      current.endDate = 'Present';
    }

    // Location
    if (!current.location && /[A-Z][a-z]+,\s*[A-Z]{2}|[A-Z][a-z]+,\s*[A-Z][a-z]+/.test(line)) {
      current.location = line.match(/[A-Z][a-z]+,\s*[A-Z]{2}|[A-Z][a-z]+,\s*[A-Z][a-z]+/)?.[0];
    }

    // Description (bullet points)
    if (/^[\-\*•]\s/.test(line) || /^\d+[\.\)]\s/.test(line)) {
      (current.description ||= []).push(line.replace(/^[\-\*•\d\.\)]\s*/, ''));
    } else if (current.company && line.length > 20 && !hasDate) {
      // Could be a description line
      (current.description ||= []).push(line);
    }
  }

  if (current.company || current.role) {
    entries.push(current as typeof entries[0]);
  }

  return entries.filter(e => e.company || e.role);
}

/**
 * Parse projects from section lines
 */
export function parseProjects(lines: string[]): Array<{
  name: string;
  description?: string;
  technologies: string[];
  link?: string;
}> {
  const entries: Array<{
    name: string;
    description?: string;
    technologies: string[];
    link?: string;
  }> = [];

  let current: Partial<{
    name: string;
    description: string;
    technologies: string[];
    link: string;
  }> = { technologies: [] as string[] };

  const techKeywords = [
    'react', 'node', 'python', 'javascript', 'typescript', 'java', 'go', 'rust',
    'aws', 'docker', 'kubernetes', 'postgresql', 'mongodb', 'redis', 'graphql',
    'rest', 'api', 'sql', 'nosql', 'html', 'css', 'tailwind', 'next', 'vue',
    'angular', 'express', 'django', 'flask', 'spring', 'rails', 'laravel',
    'git', 'ci/cd', 'jenkins', 'github actions', 'terraform', 'ansible',
  ];

  for (const line of lines) {
    // Check for project link
    const linkMatch = line.match(/https?:\/\/[^\s]+/);
    if (linkMatch && !current.link) {
      current.link = linkMatch[0];
    }

    // Detect technologies
    const foundTechs = techKeywords.filter(tech =>
      line.toLowerCase().includes(tech.toLowerCase())
    );
    if (foundTechs.length > 0) {
      current.technologies = [...new Set([...(current.technologies || []), ...foundTechs])];
    }

    // New project entry (heuristic: line with | or :: or just a title-like line)
    if (
      (line.includes('|') || line.includes('::') || line.includes('–')) &&
      current.name
    ) {
      entries.push(current as typeof entries[0]);
      current = { technologies: [] as string[], name: line.split(/[|::–]/)[0].trim() };
      continue;
    }

    // First substantial non-tech, non-link line is likely the name
    if (!current.name && line.length > 3 && line.length < 80 && !linkMatch && foundTechs.length === 0) {
      current.name = line;
      continue;
    }

    // Description
    if (current.name && line.length > 20 && !linkMatch && foundTechs.length === 0) {
      current.description = line;
    }
  }

  if (current.name) {
    entries.push(current as typeof entries[0]);
  }

  return entries.filter(e => e.name);
}

/**
 * Parse skills from section lines
 */
export function parseSkills(lines: string[]): string[] {
  const skills = new Set<string>();

  for (const line of lines) {
    // Split by common delimiters
    const parts = line.split(/[,;|•\n]/);
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.length > 1 && trimmed.length < 50) {
        skills.add(trimmed);
      }
    }
  }

  return Array.from(skills);
}

/**
 * Parse certifications from section lines
 */
export function parseCertifications(lines: string[]): Array<{
  name: string;
  issuer?: string;
  date?: string;
  link?: string;
}> {
  const entries: Array<{
    name: string;
    issuer?: string;
    date?: string;
    link?: string;
  }> = [];

  let current: Partial<{
    name: string;
    issuer: string;
    date: string;
    link: string;
  }> = {};

  const dateRegex = /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\d{4}/gi;

  for (const line of lines) {
    const linkMatch = line.match(/https?:\/\/[^\s]+/);
    const dates = line.match(dateRegex);

    if (dates && current.name) {
      if (!current.date) current.date = dates[0];
    }

    if (linkMatch && !current.link) {
      current.link = linkMatch[0];
    }

    // New certification
    if (current.name && (dates || linkMatch || line.length < 5)) {
      entries.push(current as typeof entries[0]);
      current = {};
    }

    if (!current.name && line.length > 3) {
      current.name = line;
    } else if (current.name && !current.issuer && line.length > 3) {
      current.issuer = line;
    }
  }

  if (current.name) {
    entries.push(current as typeof entries[0]);
  }

  return entries.filter(e => e.name);
}

/**
 * Parse achievements from section lines
 */
export function parseAchievements(lines: string[]): string[] {
  const achievements: string[] = [];

  for (const line of lines) {
    // Clean up bullet points
    const cleaned = line.replace(/^[\-\*•\d\.\)]\s*/, '').trim();
    if (cleaned.length > 5) {
      achievements.push(cleaned);
    }
  }

  return achievements;
}