export { cn } from "cn";

/**
 * Get the backend URL for this deployment.
 */
export function backendUrl(): string {
  return import.meta.env.VITE_PUBLIC_BACKEND_URL || "http://localhost:3000";
}

/**
 * Get the frontend URL for this deployment.
 */
export function frontendUrl(): string {
  return import.meta.env.VITE_PUBLIC_FRONTEND_URL || "http://localhost:5173";
}
