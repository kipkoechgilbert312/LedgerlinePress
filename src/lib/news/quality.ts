import type { QualityIssue, QualityReport } from "./types";

const COMMON_SPELLING: Record<string, string> = {
  recieve: "receive", seperate: "separate", definately: "definitely",
  occured: "occurred", goverment: "government", enviroment: "environment",
  accomodate: "accommodate", begining: "beginning", sucess: "success",
  succesful: "successful", independant: "independent", existance: "existence",
  maintanance: "maintenance", priviledge: "privilege", neccessary: "necessary",
  tommorow: "tomorrow", wierd: "weird", untill: "until", adress: "address",
  arguement: "argument",
};

const INCITEMENT = [
  /\b(kill|murder|assassinate)\s+(the\s+)?(president|leader|mp|governor|judge)/i,
  /\b(overthrow|coup)\s+(the\s+)?government/i,
  /\b(attack|bomb|shoot)\s+(the\s+)?(police|army|military)/i,
  /\bincite\s+(violence|hatred|war)/i,
];

const ILLEGAL = [
  /\b(buy|sell)\s+(drugs|cocaine|heroin|weapons?)\b/i,
  /\b(child\s+porn|underage\s+sex)/i,
  /\b(how\s+to\s+(make|build)\s+(bomb|explosive))/i,
];

function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function spellingIssues(body: string): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const words = body.toLowerCase().match(/\b[a-z]{4,}\b/g) ?? [];
  const seen = new Set<string>();
  for (const w of words) {
    if (COMMON_SPELLING[w] && !seen.has(w)) {
      seen.add(w);
      issues.push({ type: "spelling", message: `Possible misspelling: “${w}” → “${COMMON_SPELLING[w]}”`, severity: "warning", highlight: w });
    }
  }
  return issues;
}

function bannedIssues(body: string, banned: string): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const list = banned.split(/[,;\n]/).map(w => w.trim().toLowerCase()).filter(w => w.length > 1);
  const lower = body.toLowerCase();
  for (const w of list) {
    if (lower.includes(w)) issues.push({ type: "banned", message: `Restricted term: “${w}”`, severity: "error", highlight: w });
  }
  return issues;
}

function safetyIssues(body: string): QualityIssue[] {
  const issues: QualityIssue[] = [];
  for (const re of INCITEMENT) if (re.test(body)) { issues.push({ type: "incitement", message: "Possible incitement detected.", severity: "error" }); break; }
  for (const re of ILLEGAL) if (re.test(body)) { issues.push({ type: "incitement", message: "Possible illegal content.", severity: "error" }); break; }
  return issues;
}

function originality(body: string): number {
  const words = body.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  if (words.length < 30) return 40;
  const set = new Set<string>();
  let repeats = 0;
  for (let i = 0; i < words.length - 2; i++) {
    const t = `${words[i]} ${words[i+1]} ${words[i+2]}`;
    if (set.has(t)) repeats++; else set.add(t);
  }
  return Math.max(15, Math.min(98, Math.round((set.size / Math.max(1, words.length - 2)) * 110 - repeats * 2)));
}

export function runQualityCheck(input: {
  title: string; body: string; minWords: number; maxWords: number; bannedWords: string;
  isPolitics?: boolean; eventDate?: string | null; politicsFreshHours?: number; originalityOverride?: number;
}): QualityReport {
  const issues: QualityIssue[] = [];
  const wc = wordCount(input.body);
  if (wc < input.minWords) issues.push({ type: "wordcount", message: `${wc} words (min ${input.minWords})`, severity: "error" });
  if (wc > input.maxWords) issues.push({ type: "wordcount", message: `${wc} words (max ${input.maxWords})`, severity: "error" });
  if (input.title.trim().length < 8) issues.push({ type: "other", message: "Title too short", severity: "error" });
  issues.push(...spellingIssues(input.body), ...bannedIssues(input.body, input.bannedWords), ...safetyIssues(input.body));
  if (input.isPolitics && input.eventDate) {
    const age = (Date.now() - new Date(input.eventDate).getTime()) / 3600000;
    if (age > (input.politicsFreshHours ?? 72)) issues.push({ type: "freshness", message: `Political content older than ${input.politicsFreshHours ?? 72}h`, severity: "warning" });
  }
  const orig = input.originalityOverride ?? originality(input.body);
  if (orig < 50) issues.push({ type: "plagiarism", message: `Originality ${orig}% low`, severity: "error" });
  else if (orig < 70) issues.push({ type: "plagiarism", message: `Originality ${orig}% moderate`, severity: "warning" });
  const errors = issues.filter(i => i.severity === "error").length;
  const warnings = issues.filter(i => i.severity === "warning").length;
  const qualityScore = Math.max(0, Math.min(100, orig - errors * 15 - warnings * 5 + (wc >= input.minWords ? 5 : 0)));
  const passed = errors === 0 && orig >= 50;
  return { wordCount: wc, originalityScore: orig, qualityScore, issues, passed, autoApproveEligible: passed && orig >= 85 && qualityScore >= 80 };
}

export async function fetchExternalOriginality(_body: string, _provider: string, _key: string): Promise<number | null> {
  return null; // hook for Copyleaks / Originality.ai when key is set
}
