import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'CourseBridge AI — Your semester, in sync', description: 'Your courses, assignments, notes, and AI study support in one calm workspace.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
