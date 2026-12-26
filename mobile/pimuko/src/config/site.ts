/**
 * Where Pimuko lives on the web. Set EXPO_PUBLIC_SITE_URL to a domain you
 * control. Until then the reserved `.invalid` host is used, so no request,
 * wallet prompt or share link can reach a domain owned by someone else.
 */
const configured = process.env.EXPO_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '');

export const HAS_SITE = Boolean(configured);

/** Always a parseable https URL: wallet SDKs crash on an empty origin. */
export const SITE_URL = configured || 'https://pimuko.invalid';

/** A link to share, or undefined while no site is configured. */
export function siteLink(path: string): string | undefined {
    return HAS_SITE ? `${SITE_URL}${path}` : undefined;
}
