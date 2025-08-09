import '@testing-library/jest-dom';
import { vi } from 'vitest';
import { ReactElement } from 'react';

// Mock Firebase
vi.mock('../../client/src/services/firebase', () => ({
  auth: {
    currentUser: null,
  },
  db: {},
  googleProvider: {}
}));

// Mock Firebase Auth functions
vi.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  updatePassword: vi.fn(),
  signInWithPopup: vi.fn(),
  updateProfile: vi.fn(),
  onAuthStateChanged: vi.fn()
}));

// Mock Firestore functions
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
  serverTimestamp: vi.fn(() => ({ seconds: Date.now() / 1000 }))
}));

// Mock Toast
vi.mock('../../client/src/hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn()
  })
}));

// Mock Router
vi.mock('wouter', () => ({
  useLocation: () => ['/', vi.fn()],
  useRoute: () => [false, {}],
  Link: ({ children, href, ...props }: any) => 
    React.createElement('a', { href, ...props }, children),
  Switch: ({ children }: any) => children,
  Route: ({ children }: any) => children
}));

// Mock i18n
vi.mock('../../client/src/i18n', () => ({
  t: new Proxy({}, {
    get: (target, prop) => prop.toString()
  })
}));

// Setup global test environment
(global as any).ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn()
}));

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Add React to global scope for JSX
import React from 'react';
(global as any).React = React;