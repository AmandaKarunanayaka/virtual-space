// Centralized API Configuration

const RAW_API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Ensure no trailing slash on API_URL
export const API_URL = RAW_API_URL.replace(/\/+$/, "");

/**
 * Constructs a full image URL.
 * Supports absolute URLs (http/https/data), root-relative paths (/images/...),
 * and relative paths (images/...).
 */
export const getImageUrl = (path: string | undefined | null): string => {
  if (!path) return "";
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:")
  ) {
    return path;
  }
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_URL}${cleanPath}`;
};
