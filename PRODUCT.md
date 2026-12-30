# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

High-school and college students who need to organize multiple courses, deadlines, notes, and study activities in one workspace.

## Product Purpose

CourseBridge AI brings course organization, assignment tracking, notes, study planning, practice activities, and AI study support into one student workspace. Success means students can quickly understand what needs attention, keep their academic materials organized, and use study tools grounded in the information they provide.

## Positioning

A student-built workspace that combines everyday academic organization with transparent learning insights and a personal assignment-time experiment. Its ML feature is explicitly based on the student's own recorded completion history rather than claiming universal prediction accuracy.

## Operating Context

Students use the product across a semester on desktop and mobile web. They add courses and assignments, import syllabus or notes content, ask the AI Study Buddy for explanations, plan study sessions, record practice performance, and review learning progress.

## Capabilities and Constraints

- Next.js 15 and React 19 web application.
- Supabase email authentication and per-user workspace persistence, with browser-local data support.
- Google Gemini API for study assistance, syllabus extraction, and quiz generation.
- FastAPI service for learning insights, workload analysis, recommendations, and personalized assignment-time estimation.
- Personalized assignment-time estimation uses K-nearest-neighbors regression over student-entered completion history and requires at least three examples. Other analytics and workload features are rule-based or descriptive, not trained ML.
- Shared study-group membership and invitations are not currently implemented as a multi-user collaboration system.
- The app must not invent syllabus dates, academic records, model accuracy, or product capabilities.
- Student information and notes must remain private to the student's account unless a specific sharing feature and access policy are deliberately implemented.

## Brand Commitments

The product name is CourseBridge AI. Its voice is calm, encouraging, student-friendly, clear, and honest about what AI and ML features do. Existing teal-green accents and DM Sans / Manrope typography are the incumbent visual direction.

## Evidence on Hand

The repository contains the implemented application, Supabase schema, Gemini API route, FastAPI ML service, and README methodology. No independently verified model accuracy, user testimonials, or measured learning-outcome claims are established.

## Product Principles

- Make the next useful student action easy to find.
- Keep academic information organized and understandable.
- Be transparent about AI-generated content and ML methodology.
- Preserve student control over personal learning data.
- Work reliably across desktop and mobile web.
