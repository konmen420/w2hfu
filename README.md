# ResumeFolio - Resume to Portfolio Converter

A Next.js application that transforms PDF resumes into polished, dynamic portfolio websites. Users upload their resume PDF, the system extracts and parses the content, and generates a professional portfolio with structured sections for experience, projects, skills, education, and more.

## Overview

ResumeFolio is a full-stack web application built with Next.js 16.5.3 (App Router) that provides an end-to-end solution for converting resumes into professional portfolios. The application features:

- Drag-and-drop PDF upload with client-side validation
- Server-side PDF text extraction using pdfjs-dist
- Structured resume parsing with automatic section detection
- Dynamic portfolio rendering with smooth animations
- Session-based storage (no permanent data retention)

## Problem Statement

Modern professionals need impressive portfolios to showcase their experience, but creating one from scratch is time-consuming and requires design skills. Traditional solutions either:

1. Require manual entry of resume information
2. Produce generic templates
3. Store data permanently on servers

ResumeFolio addresses these issues by automatically extracting structured data from resumes and generating personalized portfolios in seconds, while maintaining privacy through temporary session storage only.

## Features

### Resume Processing
- PDF upload with drag-and-drop interface
- Client-side file validation (PDF only, <5MB)
- Server-side text extraction using pdf.js
- Automatic section detection (EXPERIENCE, EDUCATION, SKILLS, PROJECTS, etc.)

### Portfolio Display
- Hero section with name, headline, and contact info
- Experience timeline with company, role, location, and achievements
- Projects showcase with technologies and links
- Skills cloud visualization
- Education history with degrees and dates
- Certifications display
- Achievements list

### User Experience
- Animated processing steps with visual feedback
- Responsive design for all screen sizes
- Dark/light mode support
- Smooth scroll navigation between sections
- GitHub and LinkedIn integration

## Application Flow

```
┌─────────────────┐
│  Upload Resume  │
│  (PDF, <5MB)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Validate File   │
│ • PDF MIME type │
│ • File size     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ POST /api/parse-│
│    resume       │
│ • Extract text  │
│ • Parse sections│
│ • Validate JSON │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Store in        │
│ sessionStorage  │
│ (temporary)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Redirect to     │
│ /portfolio      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Render Dynamic  │
│ Portfolio       │
│ • Load from     │
│   sessionStorage│
│ • Display all   │
│   sections      │
└─────────────────┘
```

## Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | Next.js | 16.5.3 |
| Runtime | React | 19.3.1 |
| Renderer | Turbopack | - |
| Styling | Tailwind CSS | 4.3.3 |
| Icons | Lucide React | 1.94.0 |
| Animations | Framer Motion | 15.0.3 |
| PDF Parsing | pdfjs-dist | 6.5.438 |
| Validation | Zod | 4.6.7 |
| State Mgmt | React Hooks (useState, useEffect) | - |
| Storage | sessionStorage | - |

## Architecture

### Frontend Architecture
- **Component-based**: Reusable UI components for file upload, processing screen, and portfolio sections
- **Type-safe**: Full TypeScript integration with strict type checking
- **Server Components**: Default for portfolio page (data loaded from session)
- **Client Components**: Home page with interactive elements

### Backend Architecture
- **API Route**: `/api/parse-resume` handles all resume processing
- **Validation Layer**: Zod schemas validate PDF files (type, size)
- **Extraction Layer**: PDF.js extracts text from each page
- **Parsing Layer**: Section-based parser extracts structured data
- **Response Layer**: Returns validated JSON profile

### Data Flow
1. User uploads PDF → File validation
2. FormData sent to API route → Server processing
3. PDF text extracted → Sections parsed
4. Profile JSON validated → Stored in sessionStorage
5. User redirected → Portfolio renders from storage

## Project Structure

```
w2h/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── parse-resume/
│   │   │       └── route.ts          # API endpoint
│   │   ├── page.tsx                   # Home page
│   │   └── portfolio/
│   │       └── page.tsx               # Portfolio page
│   ├── components/
│   │   ├── ui/
│   │   │   └── Button.tsx            # Polymorphic button
│   │   └── upload/
│   │       ├── FileUpload.tsx        # Drag-and-drop upload
│   │       └── ProcessingScreen.tsx  # Progress visualization
│   └── lib/
│       ├── schemas/
│       │   └── profile.ts            # Zod validation schemas
│       └── resume/
│           ├── parser.ts             # Main parser orchestrator
│           ├── section-parser.ts     # Section extraction logic
│           └── extract-text.ts       # PDF text extraction
├── public/                           # Static assets
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

## Resume Parsing Approach

### Text Extraction
Uses `pdfjs-dist` (Mozilla's PDF.js) to extract text from PDF pages in the Node.js environment:
- Loads PDF via Uint8Array from file buffer
- Iterates through all pages
- Extracts text items from each page's text content
- Joins with proper spacing and trims

### Section Detection
Implements keyword-based section detection:
- Scans for section headers: `SUMMARY`, `EXPERIENCE`, `EDUCATION`, `SKILLS`, `PROJECTS`, `CERTIFICATIONS`, `ACHIEVEMENTS`
- Groups content under detected sections
- Falls back to line-by-line parsing

### Contact Info Extraction
- Regex patterns match email, phone, LinkedIn URLs, GitHub URLs
- Location extracted from standalone lines after name/headline

### Experience Parsing
- Detects company names (lines before role)
- Extracts roles, dates, locations from formatted entries
- Bullet points captured as experience descriptions

### Skills Parsing
- Splits comma-separated skills lists
- Removes duplicates with Set
- Handles both `Skills:` sections and inline lists

## API Documentation

### POST /api/parse-resume

**Description**: Parses an uploaded PDF resume and returns structured profile data.

**Request**:
```
Content-Type: multipart/form-data

file: PDF file (< 5MB, type: application/pdf)
```

**Success Response** (200):
```json
{
  "profile": {
    "personal": {
      "name": "John Doe",
      "headline": "Software Engineer",
      "email": "john@example.com",
      "phone": "+1 555-1234",
      "linkedin": "https://linkedin.com/in/...",
      "github": "https://github.com/...",
      "website": "https://...",
      "location": "San Francisco, CA"
    },
    "about": "Summary text...",
    "experience": [...],
    "education": [...],
    "skills": [...],
    "projects": [...],
    "certifications": [...],
    "achievements": [...]
  }
}
```

**Error Responses**:
- 400: `{ "error": "Please upload a PDF file." }`
- 400: `{ "error": "File size must be less than 5 MB." }`
- 500: `{ "error": "Failed to extract text from PDF." }`

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd w2h

# Install dependencies
npm install

# Or with yarn
yarn install

# Or with pnpm
pnpm install
```

## Local Development

```bash
# Start development server
npm run dev

# Open http://localhost:3000
```

The development server supports:
- Hot reload on file changes
- Turbopack for fast builds
- API route debugging

## Production Build

```bash
# Build for production
npm run build

# Start production server
npm run start
```

Build output:
- Optimized static assets
- Server-side rendered pages
- API routes compiled
- Tailwind CSS purged

## Testing

```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

Test suite includes:
- Unit tests for all parser functions
- Integration test for complete resume parsing
- Mock data for reproducible results

## Environment Variables

The application currently has no required environment variables. The optional AI-enhanced parser feature (placeholder) would use an API key.

For deployment, you may need:
```
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Error Handling

### Client-Side
- File type validation before upload
- File size validation (5MB limit)
- Processing error display in UI
- Network error handling with try/catch

### Server-Side
- PDF validity check via magic bytes
- File type verification
- Extraction error handling
- JSON parsing error handling
- Validation error responses

### Error Messages
- Clear, user-friendly language
- Specific validation feedback
- Recovery guidance

## Security / Privacy

### Security Measures
- No file storage (server-side extraction only)
- Session-based storage (transient)
- MIME type validation
- File size limits

### Privacy
- **No permanent data storage**: Profile data only stored in browser sessionStorage
- **Session-only persistence**: Data cleared when browser session ends
- **No server memory**: PDF data not retained after processing
- **HTTPS recommended**: For production deployments

## Screenshots

Create a `docs/screenshots/` directory and add:

1. `home-page.png` - Upload interface with drag-and-drop area
2. `processing-screen.png` - Animated step-by-step progress
3. `portfolio-page.png` - Professional portfolio display
4. `portfolio-dark-mode.png` - Dark theme variant

## Known Limitations

1. **PDF Quality**: Complex layouts, multi-column text, or scanned documents (image PDFs) may not parse accurately
2. **Section Detection**: May miss custom section headers not in the predefined list
3. **Contact Extraction**: Non-standard formatting may cause extraction failures
4. **Date Formats**: Limited date format recognition; standard formats work best
5. **Nested Lists**: Not all bullet point styles are captured
6. **Fonts**: Some custom fonts may not render text correctly in pdf.js

## Future Improvements

1. **AI Enhancement**: Add optional AI-powered resume refinement
2. **Template Gallery**: Multiple portfolio layout options
3. **Export Options**: PDF/PNG export of portfolio
4. **SEO Optimization**: Meta tags for search engine discovery
5. **Custom Domain**: Allow custom domain mapping
6. **Analytics**: Track portfolio views (privacy-focused)
7. **Resume Backup**: Optional cloud storage integration
8. **Batch Processing**: Multiple resume uploads

## Design Decisions

### Why pdfjs-dist?
- Pure JavaScript (no Node.js native dependencies)
- Works in both browser and server environments
- Mozilla-maintained with good community support
- No external services required

### Why sessionStorage over localStorage?
- Data cleared on browser close for privacy
- Same-origin security context
- Simpler than server-side database for this use case
- No user accounts required

### Why Tailwind CSS?
- Utility-first approach for rapid UI development
- Zero-runtime CSS generation
- Dark mode support via CSS variables
- Small bundle size with purge

### Why Zod for Validation?
- TypeScript integration (Zod → TypeScript types)
- Runtime validation (not just compile-time)
- Error messages with path information
- Schema composition for complex data

### Why Framer Motion?
- Spring animations for natural feel
- SVG and DOM element support
- Gesture handling for mobile
- Reduced motion accessibility

### Why no backend database?
- Session storage sufficient for single-use scenario
- No user accounts = no authentication complexity
- Lower hosting costs
- Simplified deployment (can deploy to Vercel without DB)