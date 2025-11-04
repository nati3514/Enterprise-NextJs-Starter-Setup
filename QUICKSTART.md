# Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Your backend API URL (or use mock data)

## Installation Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
# Copy environment template
cp .env.example .env.local

# Edit .env.local and set your API URL
# NEXT_PUBLIC_API_BASE_URL=http://your-backend-api.com/api
```

### 3. Run Development Server
```bash
npm run dev
```

Visit: **http://localhost:3000**

## First Steps After Installation

### 1. Test Login Page
Navigate to `/login` and you'll see the login form with demo credentials.

### 2. Connect to Your Backend
Update the API base URL in `.env.local`:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
```

### 3. Configure API Endpoints
If your backend has different endpoint URLs, update `config/constants.ts`:
```typescript
export const API_ENDPOINTS = {
  LOGIN: '/auth/login',           // Update these
  REFRESH_TOKEN: '/auth/refresh', // to match your backend
  ME: '/auth/me',
  // ... more endpoints
};
```

## Testing Without a Backend

The dashboard uses mock data by default. To test the UI:

1. Visit `/login`
2. Enter any credentials (validation will work)
3. The login will fail gracefully with a toast notification
4. Comment out the API call in `hooks/useAuth.ts` to bypass authentication

## Common Commands

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Run production build
npm run lint         # Run ESLint

# Type Checking
npm run type-check   # (if configured)
```

## Project Structure at a Glance

```
src/
├── app/              # Pages (Next.js App Router)
│   ├── dashboard/   # Dashboard page
│   ├── login/       # Login page
│   └── layout.tsx   # Root layout
├── components/      # React components
│   ├── auth/       # Auth components (Can, ProtectedRoute)
│   ├── layout/     # Layout components (Sidebar, Header)
│   └── ui/         # UI components (Button, Input, Card)
├── hooks/          # Custom React hooks
├── lib/            # API clients, utilities
├── store/          # Zustand state stores
└── types/          # TypeScript types
```

## Making Your First Change

### Add a New Page

1. Create folder: `app/my-page/`
2. Create file: `app/my-page/page.tsx`
3. Add content:

```tsx
'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function MyPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <h1>My New Page</h1>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
```

4. Add to sidebar navigation in `components/layout/Sidebar.tsx`

### Add a New Component

1. Create file: `components/ui/MyComponent.tsx`
2. Define component:

```tsx
import React from 'react';

interface MyComponentProps {
  title: string;
}

export const MyComponent: React.FC<MyComponentProps> = ({ title }) => {
  return <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">{title}</div>;
};
```

3. Import and use it anywhere

## Understanding Authentication

The app uses JWT token-based authentication:

1. User logs in → receives `accessToken` and `refreshToken`
2. Tokens stored in `localStorage`
3. `accessToken` sent with every API request (via Axios interceptors)
4. When token expires, automatically refreshed using `refreshToken`

**Key Files:**
- `hooks/useAuth.ts` - Authentication logic
- `lib/api/client.ts` - Axios setup with token refresh
- `store/authStore.ts` - Auth state management

## Backend API Contract

Your backend should return this structure:

### Login Response
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

The access token is a JWT (JSON Web Token) that contains encoded user information. While the token can be decoded to view its contents, it is cryptographically signed to prevent tampering. The server verifies this signature on each request to ensure the token hasn't been modified.

Example decoded token payload:
```json
{
  "sub": "123",
  "email": "user@example.com",
  "name": "John Doe",
  "roles": ["admin", "user"],
  "permissions": ["user:read", "user:create"],
  "iat": 1712345678,  // Issued at timestamp
  "exp": 1712349278   // Expiration timestamp
}
```

**Security Note**: 
- The token is signed with a server-side secret key
- Any modification to the token will invalidate its signature
- The server always verifies the token signature and checks permissions
- Sensitive operations should always include server-side permission checks

### Error Response
```json
{
  "success": false,
  "message": "Invalid credentials",
  "errors": {
    "email": ["Email is required"],
    "password": ["Password must be at least 6 characters"]
  }
}
```

## Theming

Toggle dark/light mode:
- Click the theme switcher in the header
- Programmatically: `setTheme('dark')` or `setTheme('light')`

## Notifications

Show toast notifications:
```typescript
import toast from 'react-hot-toast';

toast.success('Success!');
toast.error('Error!');
toast.loading('Loading...');
```

## Permission Checking

Protect UI elements:
```tsx
import { Can } from '@/components/auth/Can';

<Can permission="user:create">
  <CreateUserButton />
</Can>
```

Check programmatically:
```tsx
import { usePermission } from '@/hooks/usePermission';

const { hasPermission } = usePermission();

if (hasPermission('user:delete')) {
  // Show delete button
}
```

## Troubleshooting

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors
```bash
# Check types
npx tsc --noEmit
```

### Can't Connect to Backend
1. Check `.env.local` has correct API URL
2. Verify backend is running
3. Check CORS settings on backend
4. Open browser DevTools → Network tab to see requests

### Login Not Working
1. Check browser console for errors
2. Verify API endpoint returns correct response format
3. Check token storage in DevTools → Application → Local Storage

## Next Steps

1. ✅ Read the full [README.md](./README.md)
2. ✅ Review [ARCHITECTURE.md](./ARCHITECTURE.md) for design decisions
3. ✅ Connect your backend API
4. ✅ Customize theme colors in `tailwind.config.ts`
5. ✅ Add your company logo
6. ✅ Configure additional pages and features
7. ✅ Set up CI/CD pipeline
8. ✅ Deploy to Vercel/Netlify

## Getting Help

- Check the README for detailed documentation
- Review example components in `components/`
- Look at existing pages in `app/`
- Read inline code comments

## Useful Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Zustand](https://github.com/pmndrs/zustand)
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)

---

**Happy coding! 🚀**
