export const SESSION_COOKIE_NAME = process.env.NODE_ENV === "production" ? "__Host-rti_admin_session" : "rti_admin_session";

export function isSecureRequest(request?: Request): boolean {
  return process.env.NODE_ENV === "production" ||
    process.env.FORCE_SECURE_COOKIES === "true" ||
    request?.url.startsWith("https://") === true;
}
