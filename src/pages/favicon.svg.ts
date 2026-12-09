import type { APIRoute } from 'astro';
import { ACCENT } from '../accent';

// The favicon follows the site's accent.
export const GET: APIRoute = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${ACCENT.light.accent}"/><path d="M10 10h12L10 22h12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
