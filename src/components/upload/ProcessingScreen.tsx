'use client';

import { motion } from 'framer-motion';
import { CheckCircle, Loader2, FileText, Brain, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const steps = [
  { id: 'upload', label: 'Uploading resume', icon: FileText },
  { id: 'extract', label: 'Extracting text', icon: FileText },
  { id: 'structure', label: 'Structuring profile', icon: Brain },
  { id: 'build', label: 'Building portfolio', icon: Sparkles },
] as const;

type StepId = typeof steps[number]['id'];

interface ProcessingScreenProps {
  currentStep: StepId;
}

export function ProcessingScreen({ currentStep }: ProcessingScreenProps) {
  const currentStepIndex = steps.findIndex(s => s.id === currentStep);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Progress Steps */}
        <div className="mb-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-4 mb-4 last:mb-0"
            >
              <motion.div
                className={cn(
                  'flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all',
                  index < currentStepIndex
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : index === currentStepIndex
                    ? 'bg-slate-900/10 text-slate-900 dark:bg-white/10 dark:text-white animate-pulse'
                    : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                )}
              >
                {index < currentStepIndex ? (
                  <CheckCircle className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                )}
              </motion.div>

              <motion.span
                className={cn(
                  'font-medium transition-colors',
                  index <= currentStepIndex
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-400 dark:text-slate-500'
                )}
              >
                {step.label}
              </motion.span>

              {/* Connecting line */}
              {index < steps.length - 1 && (
                <motion.div
                  className="absolute left-5 w-0.5 h-16 -translate-y-1/2 top-1/2"
                  style={{
                    backgroundColor:
                      index < currentStepIndex
                        ? 'rgb(15 23 42)' // slate-900
                        : 'rgb(203 213 225)', // slate-300
                  }}
                />
              )}
            </motion.div>
          ))}
        </div>

        {/* Current Step Detail */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className={cn(
            'w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6',
            currentStep === 'upload' && 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
            currentStep === 'extract' && 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
            currentStep === 'structure' && 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
            currentStep === 'build' && 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
          )}>
            {currentStep === 'upload' && <FileText className="h-8 w-8" aria-hidden="true" />}
            {currentStep === 'extract' && <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />}
            {currentStep === 'structure' && <Brain className="h-8 w-8" aria-hidden="true" />}
            {currentStep === 'build' && <Sparkles className="h-8 w-8" aria-hidden="true" />}
          </div>

          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            {steps.find(s => s.id === currentStep)?.label}
          </h3>
          <p className="text-slate-500 dark:text-slate-400">
            {getStepDescription(currentStep)}
          </p>
        </motion.div>

        {/* Progress Bar */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: (currentStepIndex + 1) / steps.length }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-8"
          role="progressbar"
          aria-valuenow={Math.round(((currentStepIndex + 1) / steps.length) * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Processing progress"
        >
          <motion.div
            className="h-full bg-slate-900 dark:bg-white rounded-full"
            style={{ transformOrigin: 'left' }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

function getStepDescription(step: StepId): string {
  switch (step) {
    case 'upload':
      return 'Sending your resume to our secure server...';
    case 'extract':
      return 'Reading and extracting text from your PDF...';
    case 'structure':
      return 'Analyzing and organizing your experience...';
    case 'build':
      return 'Generating your personalized portfolio...';
  }
}