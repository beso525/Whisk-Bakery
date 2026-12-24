import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function optimizeImage(url, width = 800) {
  if (!url?.includes("res.cloudinary.com") ||
    !url.includes("/image/upload/")) return url;
  return url
    .replace(/http:/, "https:")
    .replace("/image/upload/",
      `/image/upload/f_auto,q_auto,c_limit,w_${width}/`
    );
}