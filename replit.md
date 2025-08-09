# Overview

This is a mobile-first React application built with Firebase authentication and Firestore database. The app features a comprehensive authentication system with email/password and Google OAuth sign-in, user profile management, and a clean, responsive UI designed primarily for mobile devices. It uses modern web technologies including React, TypeScript, Tailwind CSS, and shadcn/ui components, with a full-stack architecture that includes both client and server components. The entire interface is standardized in Brazilian Portuguese with a complete i18n system.

**✅ System Status (Updated Jan 2025):**
- Email/password authentication: Working
- Google OAuth with popup: Working  
- Authentication persistence: Working (browserLocalPersistence)
- Protected routes: Working
- User profile in Firestore: Working
- Profile data persistence: Working (fixed Jan 2025)
- Real-time data synchronization: Working
- Mobile-first design: Complete
- Portuguese i18n system: Complete (100% standardized)
- Text consistency verification: Automated script implemented
- Comprehensive test plan: Implemented (Jan 2025)
- Password reset flow: Optimized and tested (Jan 2025)
- Dark mode system: Complete with refined Header and global elements (Jan 2025)
- Form standardization: Complete with Tailwind Forms and unified styling (Jan 2025)

# User Preferences

Preferred communication style: Simple, everyday language.
Language preference: Brazilian Portuguese (pt-BR) for all user interface text.
Non-technical users: All interfaces must be accessible and use everyday Portuguese.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **Routing**: Wouter for lightweight client-side routing with protected routes
- **State Management**: React hooks for local state and TanStack Query for server state management
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design system
- **Mobile-First Design**: Bottom navigation tabs with responsive layout that works on both mobile and desktop

## Authentication System
- **Provider**: Firebase Authentication with multiple sign-in methods
- **Sign-in Options**: Email/password authentication and Google OAuth integration (popup-based)
- **Password Management**: Built-in password reset and update functionality
- **Route Protection**: Protected routes that redirect unauthenticated users to login
- **Session Management**: Firebase auth state persistence with browserLocalPersistence
- **Google OAuth**: Configured with signInWithPopup for reliable authentication flow
- **Domain Authorization**: Configured for Replit domains (workspace--braun86.replit.dev)
- **User Document Creation**: Proper separation - documents created only on signup, not on subsequent logins

## Data Storage
- **Primary Database**: Firestore for user document storage and real-time synchronization
- **Schema Design**: User documents stored in `users/{uid}` collection with fields for profile information
- **Data Synchronization**: Real-time listeners (onSnapshot) for automatic UI updates when user data changes
- **Data Persistence**: Proper document merging with setDoc({merge: true}) prevents data overwriting
- **Firestore Rules**: Configured for authenticated user access with proper create/read/update/delete permissions
- **Backup Storage**: In-memory storage interface for server-side operations (currently using MemStorage)

## UI/UX Design Patterns
- **Mobile-First Approach**: Fixed bottom navigation tabs mimicking native mobile app behavior
- **Component Architecture**: Reusable components with consistent styling and behavior patterns
- **Form Handling**: Controlled components with validation and error handling using standardized FormInput, FormSelect, FormTextArea
- **Loading States**: Proper loading indicators and skeleton screens for better user experience
- **Responsive Design**: Fluid layout that adapts from mobile to desktop while maintaining bottom tab navigation
- **Internationalization**: Complete i18n system with Brazilian Portuguese as the primary language
- **Text Consistency**: Automated verification system to ensure zero English text in production
- **Dark Mode**: Refined theme system with optimized CSS tokens, Header with gradient backdrop, logo contrast preservation
- **Form Standardization**: Unified styling system using @tailwindcss/forms with consistent autofill support and cross-browser compatibility

## Server Architecture
- **Runtime**: Node.js with Express.js framework
- **Build System**: ESBuild for server bundling and Vite for client bundling
- **Development Setup**: Hot module replacement and error overlay for development experience
- **Static Serving**: Vite middleware for serving client assets in development
- **API Structure**: RESTful API endpoints with `/api` prefix for server routes

# External Dependencies

## Firebase Services
- **Firebase Authentication**: User authentication with email/password and Google OAuth
- **Firestore Database**: Real-time NoSQL database for user profile data
- **Firebase SDK**: Client-side SDK for authentication and database operations

## UI/Component Libraries
- **shadcn/ui**: Complete component library built on Radix UI primitives
- **Radix UI**: Unstyled, accessible UI primitives for complex components
- **Lucide React**: Icon library for consistent iconography throughout the app
- **Tailwind CSS**: Utility-first CSS framework for styling and responsive design
- **@tailwindcss/forms**: Form styling plugin with strategy-based approach for consistent input styling across themes

## Development Tools
- **Vite**: Build tool and development server with HMR support
- **TypeScript**: Type safety and better developer experience
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration

## State Management & Data Fetching
- **TanStack Query**: Server state management with caching and background updates
- **React Hook Form**: Form state management with validation
- **Wouter**: Lightweight routing library for single-page application navigation

## Database & ORM
- **Drizzle ORM**: Type-safe SQL query builder (configured for PostgreSQL)
- **Neon Database**: Serverless PostgreSQL database connection
- **Drizzle Kit**: Database migration and schema management tools

## Additional Utilities
- **date-fns**: Date manipulation and formatting library
- **clsx & tailwind-merge**: Utility for conditional and merged CSS classes
- **nanoid**: Unique ID generation for various application needs

## Testing Infrastructure (Added Jan 2025)
- **Vitest**: Unit and integration testing framework with coverage reporting
- **Playwright**: End-to-end testing for cross-browser validation
- **Testing Library**: React component testing utilities  
- **Firebase Emulators**: Local testing environment for Auth and Firestore
- **Test Coverage**: Configured thresholds (≥80% global, ≥90% services)
- **CI/CD Pipeline**: GitHub Actions with automated test execution
- **Test Fixtures**: Standardized test data and error message validation
- **Test Cases**: 25+ detailed test cases covering P1/P2 priorities
- **Automation Scripts**: Quick test execution and full suite automation