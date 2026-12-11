import { clerkMiddleware } from '@clerk/nextjs/server';

export default clerkMiddleware();

export const config = {
  matcher: [
    // تجاهل الملفات الداخلية لـ Next.js والملفات الثابتة (الصور، الخطوط، CSS)
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // تشغيل الحماية دائماً على مسارات API
    '/(api|trpc)(.*)',
  ],
};