'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Mail, GitBranch, Globe, MapPin, Phone,
  GraduationCap, Briefcase, FolderOpen, Award, Star,
  ChevronRight, Menu, X, Download, Share2, Link as LinkIcon
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import type { Profile, Education, Experience, Project, Certification } from '@/lib/schemas/profile';

const sectionOrder = [
  { id: 'about', label: 'About', icon: null },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'projects', label: 'Projects', icon: FolderOpen },
  { id: 'skills', label: 'Skills', icon: Star },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'achievements', label: 'Achievements', icon: Star },
] as const;

type SectionId = typeof sectionOrder[number]['id'];

interface PortfolioPageProps {
  initialProfile?: Profile;
}

export default function PortfolioPage({ initialProfile }: PortfolioPageProps) {
  const [profile, setProfile] = useState<Profile | null>(initialProfile || null);
  const [loading, setLoading] = useState(!initialProfile);
  const [error, setError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('about');

  // Load profile from sessionStorage if not provided (client-side only)
  useEffect(() => {
    if (!initialProfile && !profile) {
      const stored = sessionStorage.getItem('portfolioProfile');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          // Use setTimeout to avoid synchronous setState in effect
          setTimeout(() => setProfile(parsed), 0);
        } catch {
          setTimeout(() => setError('Failed to load profile data'), 0);
        }
      } else {
        setTimeout(() => setError('No profile data found. Please upload a resume first.'), 0);
      }
    }
    setTimeout(() => setLoading(false), 0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProfile]);

  // Determine which sections have content
  const availableSections = profile
    ? sectionOrder.filter(section => hasSectionContent(profile, section.id))
    : [];

  function hasSectionContent(p: Profile, section: SectionId): boolean {
    switch (section) {
      case 'about': return !!p.about;
      case 'experience': return p.experience.length > 0;
      case 'projects': return p.projects.length > 0;
      case 'skills': return p.skills.length > 0 || p.professionalSkills.length > 0;
      case 'education': return p.education.length > 0;
      case 'certifications': return p.certifications.length > 0;
      case 'achievements': return p.achievements.length > 0;
    }
  }

  function scrollToSection(sectionId: SectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(sectionId);
      setMobileMenuOpen(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-slate-900 dark:border-slate-700 dark:border-t-white" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-6">
            <FolderOpen className="h-8 w-8 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            No Portfolio Found
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mb-6">
            {error || 'Upload a resume first to generate your portfolio.'}
          </p>
          <Button asChild size="lg">
            <Link href="/" className="flex items-center justify-center gap-2 w-full">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              Upload Resume
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const { personal, about } = profile;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* Sticky Navigation */}
      <nav
        className={cn(
          'sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 transition-all',
          availableSections.length > 4 ? 'shadow-sm' : ''
        )}
        aria-label="Portfolio navigation"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo/Name */}
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-slate-900 dark:text-white">
                {personal.name}
              </span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {availableSections.map(section => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={cn(
                    'px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                    activeSection === section.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800'
                  )}
                  aria-current={activeSection === section.id ? 'true' : undefined}
                >
                  {section.label}
                </button>
              ))}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 ml-4 border-l border-slate-200 dark:border-slate-700 pl-4">
                {personal.github && (
                  <a
                    href={personal.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="GitHub"
                  >
                    <GitBranch className="h-5 w-5" aria-hidden="true" />
                  </a>
                )}
                {personal.linkedin && (
                  <a
                    href={personal.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="LinkedIn"
                  >
                    <LinkIcon className="h-5 w-5" aria-hidden="true" />
                  </a>
                )}
                <Button variant="ghost" size="sm" asChild>
                  <Link
                    href="/"
                    className="flex items-center gap-1"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">New</span>
                  </Link>
                </Button>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden py-4 border-t border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              <div className="flex flex-col gap-1">
                {availableSections.map(section => (
                  <button
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    className={cn(
                      'px-3 py-2 text-sm font-medium rounded-lg transition-colors text-left',
                      activeSection === section.id
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800'
                    )}
                  >
                    {section.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </nav>

      {/* Portfolio Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <section id="hero" className="mb-16" aria-labelledby="hero-heading">
          <div className="text-center max-w-3xl mx-auto">
            <motion.h1
              id="hero-heading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white mb-4"
            >
              {personal.name}
            </motion.h1>

            {personal.headline && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-xl sm:text-2xl text-slate-600 dark:text-slate-300 mb-6"
              >
                {personal.headline}
              </motion.p>
            )}

            {about && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed mb-8 max-w-2xl mx-auto"
              >
                {about}
              </motion.p>
            )}

            {/* Contact Links */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap items-center justify-center gap-3"
            >
              {personal.email && (
                <a
                  href={`mailto:${personal.email}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm font-medium"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Email
                </a>
              )}
              {personal.linkedin && (
                <a
                  href={personal.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm font-medium"
                >
                  <LinkIcon className="h-4 w-4" aria-hidden="true" />
                  LinkedIn
                </a>
              )}
              {personal.github && (
                <a
                  href={personal.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors text-sm font-medium"
                >
                  <GitBranch className="h-4 w-4" aria-hidden="true" />
                  GitHub
                </a>
              )}
              {personal.website && (
                <a
                  href={personal.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-sm font-medium"
                >
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  Website
                </a>
              )}
            </motion.div>

            {/* Location/Phone */}
            {(personal.location || personal.phone) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-slate-500 dark:text-slate-400"
              >
                {personal.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {personal.location}
                  </span>
                )}
                {personal.phone && (
                  <a
                    href={`tel:${personal.phone}`}
                    className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    {personal.phone}
                  </a>
                )}
              </motion.div>
            )}
          </div>
        </section>

        {/* Content Sections */}
        <div className="space-y-16">
          {availableSections.map((section) => (
            <motion.section
              key={section.id}
              id={section.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.5 }}
              className="pt-4"
              aria-labelledby={`${section.id}-heading`}
            >
              <div className="flex items-center gap-3 mb-8">
                {section.icon && <section.icon className="h-6 w-6 text-slate-500 dark:text-slate-400" aria-hidden="true" />}
                <h2 id={`${section.id}-heading`} className="text-2xl font-bold text-slate-900 dark:text-white">
                  {section.label}
                </h2>
              </div>

              {renderSectionContent(section.id, profile)}
            </motion.section>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center md:text-left">
              Generated with ResumeFolio
            </p>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/" className="flex items-center gap-1">
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  Create Another
                </Link>
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigator.share?.({ title: `${personal.name}'s Portfolio`, url: window.location.href })}>
                <Share2 className="h-4 w-4 mr-1" aria-hidden="true" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function renderSectionContent(sectionId: SectionId, profile: Profile) {
  const { about, skills, professionalSkills, projects } = profile;
  const allSkills = [...new Set([...skills, ...professionalSkills])];

  switch (sectionId) {
    case 'about':
      return about ? (
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{about}</p>
        </div>
      ) : null;

    case 'experience':
      return profile.experience.length > 0 ? (
        <div className="space-y-6">
          {profile.experience.map((exp, i) => (
            <ExperienceCard key={i} experience={exp} />
          ))}
        </div>
      ) : null;

    case 'projects':
      return projects.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {projects.map((project, i) => (
            <ProjectCard key={i} project={project} />
          ))}
        </div>
      ) : null;

    case 'skills':
      return allSkills.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {allSkills.map((skill, i) => (
            <span
              key={i}
              className="px-3 py-1.5 text-sm font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
            >
              {skill}
            </span>
          ))}
        </div>
      ) : null;

    case 'education':
      return profile.education.length > 0 ? (
        <div className="space-y-4">
          {profile.education.map((edu, i) => (
            <EducationCard key={i} education={edu} />
          ))}
        </div>
      ) : null;

    case 'certifications':
      return profile.certifications.length > 0 ? (
        <div className="space-y-3">
          {profile.certifications.map((cert, i) => (
            <CertificationCard key={i} certification={cert} />
          ))}
        </div>
      ) : null;

    case 'achievements':
      return profile.achievements.length > 0 ? (
        <ul className="space-y-3">
          {profile.achievements.map((achievement, i) => (
            <li key={i} className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <Star className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-slate-700 dark:text-slate-300">{achievement}</span>
            </li>
          ))}
        </ul>
      ) : null;

    default:
      return null;
  }
}

function ExperienceCard({ experience }: { experience: Experience }) {
  const { company, role, startDate, endDate, location, description } = experience;

  return (
    <div className="relative pl-8 border-l-2 border-slate-200 dark:border-slate-700">
      <div className="absolute left-0 top-1 -translate-x-1/2 w-3 h-3 rounded-full bg-slate-900 dark:bg-white border-2 border-white dark:border-slate-900" aria-hidden="true" />
      <div className="mb-2">
        <div className="flex flex-wrap items-baseline gap-2 mb-1">
          {role && <span className="text-lg font-semibold text-slate-900 dark:text-white">{role}</span>}
          {role && company && <span className="text-slate-400 dark:text-slate-500">at</span>}
          {company && <span className="text-lg font-medium text-slate-700 dark:text-slate-300">{company}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
          {(startDate || endDate) && (
            <span className="flex items-center gap-1">
              {startDate && <span>{startDate}</span>}
              {startDate && endDate && <span>–</span>}
              {endDate && <span>{endDate}</span>}
            </span>
          )}
          {location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {location}
            </span>
          )}
        </div>
      </div>
      {description.length > 0 && (
        <ul className="space-y-2 list-disc list-inside text-slate-600 dark:text-slate-300">
          {description.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const { name, description, technologies, link } = project;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group p-6 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600 transition-colors h-full flex flex-col"
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex-1 pr-4">
          {name}
        </h3>
        {link && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex-shrink-0"
            aria-label={`View ${name} project`}
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        )}
      </div>

      {description && (
        <p className="text-slate-600 dark:text-slate-300 text-sm mb-4 flex-1 leading-relaxed">
          {description}
        </p>
      )}

      {technologies.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
          {technologies.slice(0, 6).map((tech, i) => (
            <span key={i} className="px-2 py-0.5 text-xs font-medium rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
              {tech}
            </span>
          ))}
          {technologies.length > 6 && (
            <span className="px-2 py-0.5 text-xs font-medium rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-500 border border-slate-200 dark:border-slate-700">
              +{technologies.length - 6} more
            </span>
          )}
        </div>
      )}
    </motion.article>
  );
}

function EducationCard({ education }: { education: Education }) {
  const { institution, degree, field, startDate, endDate, score } = education;

  return (
    <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
      <div className="flex flex-wrap items-baseline gap-2 mb-1">
        <span className="font-semibold text-slate-900 dark:text-white">{institution}</span>
        {degree && <span className="text-slate-500 dark:text-slate-400">· {degree}</span>}
        {field && <span className="text-slate-500 dark:text-slate-400">in {field}</span>}
      </div>
      <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
        {(startDate || endDate) && (
          <span className="flex items-center gap-1">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            {startDate && <span>{startDate}</span>}
            {startDate && endDate && <span>–</span>}
            {endDate && <span>{endDate}</span>}
          </span>
        )}
        {score && (
          <span className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            {score}
          </span>
        )}
      </div>
    </div>
  );
}

function CertificationCard({ certification }: { certification: Certification }) {
  const { name, issuer, date, link } = certification;

  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
      <div className="flex-1">
        <p className="font-medium text-slate-900 dark:text-white">{name}</p>
        {issuer && <p className="text-sm text-slate-500 dark:text-slate-400">{issuer}</p>}
        {date && <p className="text-sm text-slate-400 dark:text-slate-500">{date}</p>}
      </div>
      {link && (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label={`View ${name} certification`}
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      )}
    </div>
  );
}