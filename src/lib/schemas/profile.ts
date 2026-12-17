import { z } from 'zod';

// Personal information schema
export const PersonalSchema = z.object({
  name: z.string().min(1),
  headline: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  location: z.string().optional().or(z.literal('')),
  linkedin: z.string().url().optional().or(z.literal('')),
  github: z.string().url().optional().or(z.literal('')),
  website: z.string().url().optional().or(z.literal('')),
});

// Education schema
export const EducationSchema = z.object({
  institution: z.string().min(1),
  degree: z.string().optional().or(z.literal('')),
  field: z.string().optional().or(z.literal('')),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
  score: z.string().optional().or(z.literal('')),
});

// Experience schema
export const ExperienceSchema = z.object({
  company: z.string().min(1),
  role: z.string().optional().or(z.literal('')),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
  location: z.string().optional().or(z.literal('')),
  description: z.array(z.string()).default([]),
});

// Project schema
export const ProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().or(z.literal('')),
  technologies: z.array(z.string()).default([]),
  link: z.string().url().optional().or(z.literal('')),
});

// Certification schema
export const CertificationSchema = z.object({
  name: z.string().min(1),
  issuer: z.string().optional().or(z.literal('')),
  date: z.string().optional().or(z.literal('')),
  link: z.string().url().optional().or(z.literal('')),
});

// Main Profile schema
export const ProfileSchema = z.object({
  personal: PersonalSchema,
  about: z.string().optional().or(z.literal('')),
  education: z.array(EducationSchema).default([]),
  experience: z.array(ExperienceSchema).default([]),
  skills: z.array(z.string()).default([]),
  professionalSkills: z.array(z.string()).default([]),
  projects: z.array(ProjectSchema).default([]),
  certifications: z.array(CertificationSchema).default([]),
  achievements: z.array(z.string()).default([]),
});

// Type exports
export type Personal = z.infer<typeof PersonalSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Certification = z.infer<typeof CertificationSchema>;
export type Profile = z.infer<typeof ProfileSchema>;

// Validation helper
export function validateProfile(data: unknown): { success: true; data: Profile } | { success: false; error: z.ZodError } {
  const result = ProfileSchema.safeParse(data);
  return result.success ? { success: true, data: result.data } : { success: false, error: result.error };
}