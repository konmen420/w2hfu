'use client';

import { useCallback, useRef, useState, ChangeEvent } from 'react';
import { Upload, FileText, AlertCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatFileSize } from '@/lib/utils';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onRemove: () => void;
  selectedFile: File | null;
  error: string | null;
  isProcessing: boolean;
}

export function FileUpload({
  onFileSelect,
  onRemove,
  selectedFile,
  error,
  isProcessing,
}: FileUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  }, [onFileSelect]);

  const validateFile = (file: File): string | null => {
    if (file.type !== 'application/pdf') {
      return 'Please upload a PDF file.';
    }
    if (file.size > 5 * 1024 * 1024) {
      return 'File size must be less than 5 MB.';
    }
    return null;
  };

  if (selectedFile) {
    const fileError = validateFile(selectedFile);

    return (
      <div className="w-full">
        <div
          className={`
            flex items-center gap-4 p-4 rounded-xl border transition-all
            ${fileError ? 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-900/20' : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50'}
          `}
          role="status"
          aria-live="polite"
        >
          <div className="flex-shrink-0">
            <FileText className="h-10 w-10 text-slate-600 dark:text-slate-400" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-slate-900 dark:text-white truncate">{selectedFile.name}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{formatFileSize(selectedFile.size)}</p>
            {fileError && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                {fileError}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            disabled={isProcessing}
            aria-label="Remove file"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {error && !fileError && (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-1" role="alert">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`
          relative w-full min-h-[160px] rounded-2xl border-2 border-dashed transition-all cursor-pointer
          flex flex-col items-center justify-center gap-4 p-8 text-center
          ${isDragActive
            ? 'border-slate-900 bg-slate-50 dark:border-white dark:bg-slate-800/50'
            : 'border-slate-300 hover:border-slate-400 dark:border-slate-600 dark:hover:border-slate-500'}
        `}
        role="button"
        tabIndex={0}
        onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && handleClick()}
        aria-label="Upload resume PDF"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-hidden="true"
          disabled={isProcessing}
        />

        <Upload className="h-12 w-12 text-slate-400 dark:text-slate-500" aria-hidden="true" />
        <div>
          <p className="text-lg font-medium text-slate-900 dark:text-white">
            Drag & drop your resume PDF here
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            or click to browse
          </p>
        </div>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          PDF only · Max 5 MB
        </p>
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-1 justify-center" role="alert">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}