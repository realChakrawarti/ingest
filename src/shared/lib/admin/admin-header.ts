/**
 * Header carrying the admin authorization code from the client to /api/admin/*.
 * Kept in a dependency-free module so client bundles can import it safely.
 */
export const ADMIN_HEADER = "x-admin-authorization";
