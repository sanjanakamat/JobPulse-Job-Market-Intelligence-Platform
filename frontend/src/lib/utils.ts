import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export const number = (v: number) => v.toLocaleString("en-IN");
export function experience(min: number | null, max: number | null) {
  if (min == null && max == null) return "Not specified";
  if (min == null) return `Up to ${max} yrs`;
  if (max == null) return `${min}+ yrs`;
  return min === max ? `${min} yrs` : `${min}–${max} yrs`;
}
export function salary(min: number | null, max: number | null) {
  if (min == null && max == null) return "Not disclosed";
  if (min == null) return `Up to ₹${max} LPA`;
  if (max == null) return `₹${min}+ LPA`;
  return `₹${min}–${max} LPA`;
}
export function safeUrl(url: string) {
  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol)
      ? parsed.href
      : undefined;
  } catch {
    return undefined;
  }
}
export const shortDate = (date: string | null | undefined) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Not available";
