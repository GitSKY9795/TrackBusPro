# TrackBus Safe - Bus Tracking & Safety Platform

## Overview

TrackBus Safe is a comprehensive web-based bus tracking and safety platform designed for low-bandwidth environments with a strong focus on women's safety. The application provides real-time bus tracking, safety reporting, ticket booking, and community features through both user and administrative portals.

The system is built as a full-stack web application with a React frontend, Node.js/Express backend, and PostgreSQL database. It emphasizes accessibility, multilingual support (English, Hindi, Punjabi), and offline capabilities for areas with spotty internet connectivity.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **UI Library**: Radix UI components with shadcn/ui for accessible, customizable interface elements
- **Styling**: Tailwind CSS with custom design system supporting light/dark themes and women-centric safety modes
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for robust form handling
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Database ORM**: Drizzle ORM for type-safe database operations and schema management
- **Authentication**: Replit Auth integration with session-based authentication using connect-pg-simple
- **Real-time Features**: WebSocket integration for live bus tracking and emergency alerts
- **API Design**: RESTful endpoints with role-based access control (user vs admin routes)

### Database Design
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema synchronization
- **Key Entities**: Users, buses, routes, drivers, tickets, incidents, community posts, emergency contacts, SOS alerts
- **Session Storage**: PostgreSQL table-based session management for authentication persistence

### Security & Authentication
- **Authentication Provider**: Replit Auth with OpenID Connect integration
- **Session Management**: Server-side sessions with PostgreSQL storage and automatic cleanup
- **Role-Based Access**: Separate user and admin portals with route-level authorization
- **Data Validation**: Zod schemas for runtime type checking on both client and server

### User Experience Features
- **Responsive Design**: Mobile-first approach with desktop optimization
- **Accessibility**: Screen reader support, keyboard navigation, high contrast modes
- **Progressive Web App**: Service worker ready for offline capabilities
- **Multilingual Support**: Internationalization structure for English, Hindi, and Punjabi
- **Women Safety Mode**: Specialized UI themes and features for enhanced safety

### Real-time Capabilities
- **Live Tracking**: WebSocket connections for real-time bus location updates
- **Emergency Alerts**: Instant SOS functionality with automatic contact notification
- **Push Notifications**: Browser notifications for safety alerts and bus updates

## External Dependencies

### Core Infrastructure
- **Database Hosting**: Neon PostgreSQL serverless platform for scalable data storage
- **Authentication**: Replit Auth service for secure user authentication and session management
- **Real-time Communication**: WebSocket integration for live data synchronization

### Development & Build Tools
- **Package Manager**: npm with lockfile-based dependency management
- **TypeScript**: Full-stack type safety with shared schema definitions
- **Code Quality**: ESLint integration for consistent code standards

### UI & Styling Dependencies
- **Component Library**: Radix UI primitives for accessible, headless components
- **Icon System**: Font Awesome integration for comprehensive iconography
- **Styling Framework**: Tailwind CSS with PostCSS for utility-first styling approach

### Form & Data Management
- **Form Validation**: React Hook Form with Zod resolvers for type-safe form handling
- **QR Code Generation**: qrcode library for ticket generation and verification
- **Date Handling**: date-fns for consistent date/time manipulation

### Production Considerations
- **Hosting**: Configured for Replit deployment with environment variable management
- **Build Optimization**: Vite bundling with esbuild for fast production builds
- **Error Handling**: Comprehensive error boundaries and logging for production monitoring
- **Performance**: Optimized bundle splitting and lazy loading for improved load times