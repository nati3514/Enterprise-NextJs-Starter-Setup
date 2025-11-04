# Architecture Documentation

## Overview

This document explains the architectural decisions and design patterns used in this Next.js enterprise starter project.

## Technology Choices

### Why Zustand for State Management?

**Chosen over Redux Toolkit and Recoil for these reasons:**

1. **Simplicity**: Minimal boilerplate compared to Redux
2. **Performance**: No context provider needed, avoiding re-render issues
3. **TypeScript Support**: Excellent type inference out of the box
4. **Bundle Size**: Significantly smaller (~1KB vs ~15KB for Redux)
5. **Learning Curve**: Easier for new developers to understand
6. **Middleware Support**: Built-in persistence and devtools

**When to use Redux Toolkit instead:**
- Very complex state with multiple reducers
- Need for time-travel debugging
- Team already familiar with Redux patterns

### API Client Architecture

**Axios + Interceptors Pattern**

```
Request Flow:
User Action → API Call → Request Interceptor → Add Token → API
                                              ↓
                                         Token Expiring?
                                              ↓
                                         Refresh Token
                                              ↓
                                        Retry Request

Response Flow:
API Response → Response Interceptor → Error Handler → User Notification
```

**Key Features:**
- Automatic token injection
- Proactive token refresh (5 min before expiry)
- Singleton refresh to prevent multiple calls
- Global error handling
- Request queueing during token refresh

## Authentication Architecture

### Token Management Strategy

**Storage Choice: localStorage**
- ✅ Simplest implementation
- ✅ Persists across browser sessions
- ✅ Accessible from all tabs
- ⚠️ Vulnerable to XSS (mitigated by sanitization)
- ❌ Not accessible to server components

**Alternative: HttpOnly Cookies**
- ✅ More secure (not accessible to JavaScript)
- ✅ Automatically sent with requests
- ❌ Requires backend coordination
- ❌ CSRF protection needed

### Auth Flow Diagram

```
┌─────────┐      Login       ┌──────────┐
│  User   │ ─────────────→  │ Backend  │
└─────────┘                  └──────────┘
     ↓                             │
     │  {accessToken, refreshToken}│
     │  ←─────────────────────────┘
     ↓
┌─────────────────┐
│  Store Tokens   │
│  in localStorage│
└─────────────────┘
     ↓
┌─────────────────┐
│  Decode JWT     │
│  to get user    │
│  information    │
└─────────────────┘
     ↓
┌─────────────────┐
│  Update Zustand │
│  Auth Store     │
└─────────────────┘
     ↓
┌─────────────────┐
│  Redirect to    │
│  Dashboard      │
└─────────────────┘
```

## Role-Based Access Control (RBAC)

### Permission Model

**Three-Layer Permission System:**

1. **Component Level** - `<Can>` component
2. **Route Level** - `<ProtectedRoute>` wrapper
3. **Utility Level** - `usePermission` hook

### Permission Check Flow

```
User Request
    ↓
Check isAuthenticated
    ↓
Load User Roles
    ↓
Extract Permissions from Roles
    ↓
Match Required Permissions
    ↓
Grant/Deny Access
```

### Permission Patterns

**Granular Permissions:**
```typescript
'resource:action'
// Examples:
'user:read'    // Can view users
'user:create'  // Can create users
'post:delete'  // Can delete posts
```

**Wildcard Permissions (Future):**
```typescript
'user:*'       // All user operations
'*:read'       // Read any resource
```

## Component Architecture

### Component Hierarchy

```
App (Root Layout)
├── ThemeProvider (next-themes)
├── ToastProvider (react-hot-toast)
└── Pages
    ├── Public Pages (login, 404)
    └── Protected Pages
        └── DashboardLayout
            ├── Sidebar (Navigation)
            ├── Header (User Menu, Theme Switch)
            └── Page Content
```

### Component Design Patterns

**1. Composition Pattern**
```tsx
// Instead of complex props
<Card className="...">
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>Content</CardContent>
</Card>
```

**2. Render Props Pattern**
```tsx
<Can permission="user:create" fallback={<NoAccess />}>
  <CreateButton />
</Can>
```

**3. Custom Hooks Pattern**
```tsx
// Encapsulate complex logic
const { user, login, logout } = useAuth();
const { hasPermission } = usePermission();
```

## Folder Structure Philosophy

### Separation of Concerns

```
app/          → Pages and routing (Next.js convention)
components/   → Reusable UI components
hooks/        → Custom React hooks
lib/          → Business logic, API calls, utilities
store/        → Global state management
types/        → TypeScript definitions
config/       → App configuration and constants
```

### Component Organization

**By Feature (Recommended for large apps):**
```
components/
├── auth/
├── users/
├── posts/
└── shared/
```

**By Type (Current structure - good for starters):**
```
components/
├── ui/       (presentational)
├── layout/   (structural)
└── auth/     (functional)
```

## Performance Optimizations

### 1. Code Splitting
- Automatic route-based splitting (Next.js)
- Dynamic imports for heavy components

### 2. Image Optimization
- Next.js Image component for automatic optimization
- WebP format with fallbacks

### 3. State Updates
- Zustand's selector-based subscriptions prevent unnecessary re-renders
- Component-level state for UI-only data

### 4. API Calls
- Request deduplication in Axios
- Response caching (future enhancement)

## Security Considerations

### 1. XSS Protection
- React automatically escapes user input
- Sanitize data from API before storing
- CSP headers (to be configured)

### 2. CSRF Protection
- Token-based authentication (stateless)
- SameSite cookie attributes (if using cookies)

### 3. Token Security
- Short-lived access tokens (15-30 min)
- Refresh token rotation (backend implementation)
- Secure storage practices

### 4. Permission Validation
- **Always validate on backend**
- Frontend checks are for UX only
- Never trust client-side permissions

## Error Handling Strategy

### Layered Error Handling

```
Error Level 1: API Client
    ↓ (Axios interceptor catches network/HTTP errors)
Error Level 2: Service Layer
    ↓ (Transform API errors to app-specific errors)
Error Level 3: Component Layer
    ↓ (Display user-friendly messages)
User Notification
    (Toast, inline error, error boundary)
```

### Error Types

1. **Network Errors** → "Connection failed, please try again"
2. **401 Unauthorized** → Auto-refresh token or redirect to login
3. **403 Forbidden** → Redirect to unauthorized page
4. **400 Bad Request** → Display validation errors
5. **500 Server Error** → "Something went wrong"

## Testing Strategy (Future)

### Testing Pyramid

```
          /\
         /  \    E2E Tests (Playwright)
        /    \   - Critical user flows
       /──────\
      /        \  Integration Tests (React Testing Library)
     /          \ - Component interactions
    /────────────\
   /              \ Unit Tests (Jest)
  /                \ - Utilities, hooks, pure functions
 /──────────────────\
```

## Deployment Architecture

### Build Process

```
Source Code
    ↓
TypeScript Compilation
    ↓
Tailwind CSS Processing
    ↓
Next.js Build (SSR + SSG)
    ↓
Asset Optimization
    ↓
Production Build
```

### Environment Strategy

**Development:**
- Hot reload
- Source maps
- Debug logging
- Mock API responses

**Staging:**
- Production-like build
- Real API (staging)
- Error tracking

**Production:**
- Optimized build
- CDN for static assets
- Error monitoring
- Analytics

## Scalability Considerations

### Horizontal Scaling

**Current Architecture Supports:**
- ✅ Stateless frontend (serverless deployment)
- ✅ Token-based auth (no server sessions)
- ✅ CDN-friendly static assets

### Code Splitting Strategy

```typescript
// Route-based (automatic)
app/dashboard/page.tsx → dashboard.js

// Component-based (manual)
const HeavyChart = dynamic(() => import('./HeavyChart'), {
  loading: () => <Spinner />,
  ssr: false
});
```

### State Management Scaling

**Current: Zustand**
- Single store per domain (auth, notifications, etc.)
- Selectors prevent unnecessary re-renders

**Future: Multiple Stores**
```typescript
// As app grows
useAuthStore()
useUserStore()
useProjectStore()
useSettingsStore()
```

## Migration Paths

### From Class Components
- All components are functional with hooks
- Easy to add React 19 features when available

### From JavaScript to TypeScript
- Already TypeScript-first
- Gradual typing for legacy code (if any)

### From Pages Router to App Router
- Already using App Router
- Server components ready

## Best Practices Enforced

### 1. Type Safety
- All API responses typed
- Component props interface required
- No `any` types in production code

### 2. Code Organization
- Feature-based grouping
- Clear separation of concerns
- Consistent file naming

### 3. Security First
- Never log sensitive data
- Sanitize user input
- Validate on backend

### 4. Performance First
- Lazy load heavy components
- Optimize images
- Minimize bundle size

---

**Last Updated:** 2025-11-04
**Version:** 1.0.0
