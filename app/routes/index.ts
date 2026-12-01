// routes/index.ts
export const ROUTES = {
  HOME: '/',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  USER_DETAIL: (userId: string) => `/user/${userId}`,
  SCREEN_DYNAMIC: (key: string) => `/screens/${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`
} as const;

// Type for all possible routes
export type AppRoutes = typeof ROUTES[keyof typeof ROUTES] | string;