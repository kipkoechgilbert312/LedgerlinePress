/**
 * Job-matching signals the reader can supply (decision 1 and the v5 gaps): CV skills,
 * employment type and experience level. Pure: parsing and catalogues only.
 */

export const EMPLOYMENT_TYPES = [
  { value: "full_time", label: "Full time" },
  { value: "part_time", label: "Part time" },
  { value: "contract", label: "Contract" },
  { value: "volunteer", label: "Volunteer" },
] as const;

export const EXPERIENCE_LEVELS = [
  { value: "entry", label: "Entry level", words: ["entry", "junior", "graduate", "trainee", "intern", "no experience"] },
  { value: "mid", label: "Mid level", words: ["2 years", "two years", "3 years", "three years", "mid level", "experienced"] },
  { value: "senior", label: "Senior", words: ["senior", "5 years", "five years", "lead", "manager", "head of"] },
] as const;

export const MAX_SKILLS = 30;

/** Splits a CV's skills text into clean, unique, lowercase skill names. */
export function parseSkills(text: string | null | undefined): string[] {
  if (!text) return [];
  const out: string[] = [];
  for (const raw of String(text).split(/[,;|\n•]+/)) {
    const s = raw.trim().replace(/\s+/g, " ").toLowerCase();
    if (s.length < 2 || s.length > 60) continue;
    if (!out.includes(s)) out.push(s);
    if (out.length >= MAX_SKILLS) break;
  }
  return out;
}

export function isEmployment(v: string): boolean {
  return EMPLOYMENT_TYPES.some((e) => e.value === v);
}

export function isExperience(v: string): boolean {
  return EXPERIENCE_LEVELS.some((e) => e.value === v);
}

/** Whether a job's text points to one of the chosen experience levels. */
export function experienceMatch(text: string, levels: readonly string[]): string | null {
  const hay = text.toLowerCase();
  for (const lvl of EXPERIENCE_LEVELS) {
    if (levels.includes(lvl.value) && lvl.words.some((w) => hay.includes(w))) return lvl.value;
  }
  return null;
}
