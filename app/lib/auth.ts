type AuthIdentity = {
  email?: string | null;
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
};

const PUBLIC_PATHS = ["/login"];

export function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function getAdminEmails() {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

function readRole(meta?: Record<string, unknown>) {
  const role = meta?.role;
  return typeof role === "string" ? role : undefined;
}

export function isAllowedAdmin(identity: AuthIdentity | null | undefined) {
  if (!identity?.email) return false;

  const email = identity.email.toLowerCase();
  const allowlist = getAdminEmails();
  if (allowlist.length > 0) {
    return allowlist.includes(email);
  }

  const role =
    readRole(identity.app_metadata) || readRole(identity.user_metadata);
  if (role) {
    return role === "admin" || role === "super_admin" || role === "superadmin";
  }

  return true;
}

export function safeNextPath(next: string | null | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";
  if (next.startsWith("/login")) return "/";
  return next;
}

export function displayName(identity: {
  email?: string | null;
  user_metadata?: Record<string, unknown>;
}) {
  const fullName = identity.user_metadata?.full_name;
  const name = identity.user_metadata?.name;
  return (
    (typeof fullName === "string" && fullName) ||
    (typeof name === "string" && name) ||
    identity.email?.split("@")[0] ||
    "Admin"
  );
}
