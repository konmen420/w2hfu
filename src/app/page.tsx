'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { GitBranch, ArrowRight, Upload, FileText, Brain, Sparkles } from 'lucide-react';
import { FileUpload } from '@/components/upload/FileUpload';
import { ProcessingScreen } from '@/components/upload/ProcessingScreen';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import type { Profile } from '@/lib/schemas/profile';

type Step = 'upload' | 'extract' | 'structure' | 'build';

const validateFile = (file: File): string | null => {
  if (file.type !== 'application/pdf') {
    return 'Please upload a PDF file.';
  }
  if (file.size > 5 * 1024 * 1024) {
    return 'File size must be less than 5 MB.';
  }
  return null;
};

export default function HomePage() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [, setProfile] = useState<Profile | null>(null);

  const handleFileSelect = useCallback((file: File) => {
    setError(null);
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSelectedFile(file);
  }, []);

  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
    setError(null);
  }, []);

  const handleGenerate = async () => {
    if (!selectedFile) {
      setError('Please select a PDF file first.');
      return;
    }

    const validationError = validateFile(selectedFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsProcessing(true);
    setError(null);
    setCurrentStep('upload');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      // Step 1: Upload
      setCurrentStep('extract');
      await new Promise(r => setTimeout(r, 500));

      // Step 2: Extract
      setCurrentStep('structure');
      await new Promise(r => setTimeout(r, 500));

      // Step 3: Structure - actually call API
      const response = await fetch('/api/parse-resume', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process resume');
      }

      // Step 4: Build
      setCurrentStep('build');
      await new Promise(r => setTimeout(r, 500));

      // Store profile and navigate
      setProfile(data.profile);
      sessionStorage.setItem('portfolioProfile', JSON.stringify(data.profile));

      // Navigate to portfolio page
      router.push('/portfolio');
    } catch (err) {
      setIsProcessing(false);
      setError(err instanceof Error ? err.message : 'An error occurred. Please try again.');
    }
  };

  const isFileValid = selectedFile && !validateFile(selectedFile);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* Navbar */}
      <nav className="border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <FileText className="h-6 w-6 text-slate-900 dark:text-white" aria-hidden="true" />
              <span className="text-xl font-bold text-slate-900 dark:text-white">ResumeFolio</span>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                aria-label="GitHub"
              >
                <GitBranch className="h-5 w-5" aria-hidden="true" />
              </a>
              <Button size="sm" asChild>
                <a href="/portfolio" className="flex items-center gap-2">
                  Create Portfolio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Left Side - Hero */}
          <div className="max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Turn your resume into a portfolio
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                Turn your resume into a
                <span className="block">portfolio in seconds.</span>
              </h1>

              <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                Upload your PDF resume and instantly transform your experience, skills and projects into a polished portfolio website.
              </p>

              {/* Process Steps */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                {[
                  { icon: Upload, label: 'Upload Resume', desc: 'Drop your PDF' },
                  { icon: Brain, label: 'Extract Info', desc: 'AI-powered parsing' },
                  { icon: Sparkles, label: 'Get Portfolio', desc: 'Ready to share' },
                ].map((step, i) => (
                  <motion.div
                    key={step.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="flex flex-col items-center text-center gap-2"
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <step.icon className="h-6 w-6 text-slate-600 dark:text-slate-400" aria-hidden="true" />
                    </div>
                    <span className="font-medium text-slate-900 dark:text-white text-sm">{step.label}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{step.desc}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Side - Upload Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className={cn(
              'rounded-2xl p-6 sm:p-8 transition-all',
              isProcessing
                ? 'bg-slate-50 dark:bg-slate-900'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm'
            )}>
              {isProcessing ? (
                <ProcessingScreen currentStep={currentStep} />
              ) : (
                <div className="space-y-6">
                  <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                      Upload Your Resume
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400">
                      Select a PDF file to get started
                    </p>
                  </div>

                  <FileUpload
                    onFileSelect={handleFileSelect}
                    onRemove={handleRemoveFile}
                    selectedFile={selectedFile}
                    error={error}
                    isProcessing={isProcessing}
                  />

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleGenerate}
                    disabled={!isFileValid || isProcessing}
                    loading={isProcessing}
                  >
                    Generate Portfolio
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>

                  <p className="text-center text-xs text-slate-400 dark:text-slate-500">
                    Your resume is processed securely and never stored permanently.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              ResumeFolio - Build your digital identity
            </p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
                Privacy
              </a>
              <a href="#" className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
                Terms
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}