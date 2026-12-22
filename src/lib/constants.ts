export const DEPARTMENTS = [
  "Computer Engineering",
  "Information Technology",
  "CSE (Data Science)",
  "Computer Engineering (AI)",
  "Mechanical",
  "Civil",
  "Electrical",
  "Other",
] as const;

export const ITEM_CATEGORIES = [
  "Electronics",
  "ID / Cards",
  "Books & Notes",
  "Bags",
  "Keys",
  "Bottles",
  "Clothing",
  "Other",
] as const;

export const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_NOTE_BYTES = 4 * 1024 * 1024; // 4 MB
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const NOTE_TYPES = ["application/pdf"];
