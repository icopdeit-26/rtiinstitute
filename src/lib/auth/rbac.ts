import type { RoleCode } from "@prisma/client";

export type Permission =
  | "dashboard:read"
  | "catalog:read"
  | "catalog:write"
  | "catalog:publish"
  | "pricing:read"
  | "pricing:write"
  | "pricing:publish"
  | "pages:read"
  | "pages:write"
  | "segments:write"
  | "media:write"
  | "settings:write"
  | "users:manage"
  | "audit:read"
  | "crm:manage"
  | "sessions:manage"
  | "trainers:manage"
  | "chatbot:manage";

export const ROLE_PERMISSIONS: Record<RoleCode, Permission[]> = {
  SUPER_ADMIN: [
    "dashboard:read",
    "catalog:read",
    "catalog:write",
    "catalog:publish",
    "pricing:read",
    "pricing:write",
    "pricing:publish",
    "pages:read",
    "pages:write",
    "segments:write",
    "media:write",
    "settings:write",
    "users:manage",
    "audit:read",
    "crm:manage",
    "sessions:manage",
    "trainers:manage",
    "chatbot:manage",
  ],
  CONTENT_EDITOR: [
    "dashboard:read",
    "catalog:read",
    "catalog:write",
    "catalog:publish",
    "pricing:read",
    "pages:read",
    "pages:write",
    "segments:write",
    "media:write",
  ],
  PRICING_MANAGER: [
    "dashboard:read",
    "catalog:read",
    "pricing:read",
    "pricing:write",
    "pricing:publish",
    "audit:read",
  ],
  SALES_AM: ["dashboard:read", "catalog:read", "pricing:read", "crm:manage"],
  TRAINING_OPS: ["dashboard:read", "catalog:read", "sessions:manage", "trainers:manage"],
  CHATBOT_MANAGER: ["dashboard:read", "catalog:read", "chatbot:manage"],
  VIEWER: ["dashboard:read", "catalog:read", "pricing:read", "pages:read"],
};

export function hasPermission(roleCode: RoleCode, permission: Permission): boolean {
  return ROLE_PERMISSIONS[roleCode]?.includes(permission) ?? false;
}
