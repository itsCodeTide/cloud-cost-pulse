import { clerkMiddleware } from '@clerk/nextjs/server'

// Clerk's middleware provides request context for auth() in the API route
// handlers. Authorization remains enforced inside each data route so the
// marketing page, sign-in, and sign-up pages stay public.
export default clerkMiddleware()

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
    '/__clerk/(.*)',
  ],
}
