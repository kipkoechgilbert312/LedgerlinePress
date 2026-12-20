import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown, fallback = 0) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

export type TypographySettings = {
  bodyFont: string;
  headingFont: string;
  titleSizePx: number;
  h2SizePx: number;
  h3SizePx: number;
  bodySizePx: number;
  lineHeight: number;
  paragraphSpacingPx: number;
  headingSpacingPx: number;
  letterSpacingEm: number;
  cvBodyFont: string;
  cvHeadingFont: string;
  cvNameSizePx: number;
  cvSectionSizePx: number;
  cvBodySizePx: number;
  cvLineHeight: number;
  cvSectionSpacingPx: number;
};

export const FONT_CHOICES = [
  "Source Sans 3",
  "Fraunces",
  "Calibri",
  "Arial",
  "Georgia",
  "Times New Roman",
  "Verdana",
  "Tahoma",
  "Trebuchet MS",
  "Garamond",
  "Palatino Linotype",
  "Courier New",
  "Segoe UI",
  "Helvetica",
  "Roboto",
  "Open Sans",
  "Lato",
  "Merriweather",
  "Playfair Display",
  "Inter",
] as const;

const DEFAULTS: TypographySettings = {
  bodyFont: "Source Sans 3",
  headingFont: "Fraunces",
  titleSizePx: 36,
  h2SizePx: 24,
  h3SizePx: 20,
  bodySizePx: 18,
  lineHeight: 1.65,
  paragraphSpacingPx: 16,
  headingSpacingPx: 20,
  letterSpacingEm: 0,
  cvBodyFont: "Calibri",
  cvHeadingFont: "Calibri",
  cvNameSizePx: 22,
  cvSectionSizePx: 12,
  cvBodySizePx: 10,
  cvLineHeight: 1.35,
  cvSectionSpacingPx: 10,
};

function rowToSettings(r: Record<string, any> | undefined): TypographySettings {
  if (!r) return { ...DEFAULTS };
  return {
    bodyFont: text(r.body_font) || DEFAULTS.bodyFont,
    headingFont: text(r.heading_font) || DEFAULTS.headingFont,
    titleSizePx: num(r.title_size_px, DEFAULTS.titleSizePx),
    h2SizePx: num(r.h2_size_px, DEFAULTS.h2SizePx),
    h3SizePx: num(r.h3_size_px, DEFAULTS.h3SizePx),
    bodySizePx: num(r.body_size_px, DEFAULTS.bodySizePx),
    lineHeight: num(r.line_height, DEFAULTS.lineHeight),
    paragraphSpacingPx: num(r.paragraph_spacing_px, DEFAULTS.paragraphSpacingPx),
    headingSpacingPx: num(r.heading_spacing_px, DEFAULTS.headingSpacingPx),
    letterSpacingEm: num(r.letter_spacing_em, DEFAULTS.letterSpacingEm),
    cvBodyFont: text(r.cv_body_font) || DEFAULTS.cvBodyFont,
    cvHeadingFont: text(r.cv_heading_font) || DEFAULTS.cvHeadingFont,
    cvNameSizePx: num(r.cv_name_size_px, DEFAULTS.cvNameSizePx),
    cvSectionSizePx: num(r.cv_section_size_px, DEFAULTS.cvSectionSizePx),
    cvBodySizePx: num(r.cv_body_size_px, DEFAULTS.cvBodySizePx),
    cvLineHeight: num(r.cv_line_height, DEFAULTS.cvLineHeight),
    cvSectionSpacingPx: num(r.cv_section_spacing_px, DEFAULTS.cvSectionSpacingPx),
  };
}

export async function loadTypography(): Promise<TypographySettings> {
  try {
    const rows = await q(`select * from site_typography where id = 'default' limit 1`);
    return rowToSettings(rows[0] as Record<string, any>);
  } catch {
    return { ...DEFAULTS };
  }
}

/** CSS custom properties for <html style> or a style tag */
export function typographyToCssVars(t: TypographySettings): string {
  const bodyStack = `"${t.bodyFont}", "Segoe UI", Arial, sans-serif`;
  const headStack = `"${t.headingFont}", Georgia, "Times New Roman", serif`;
  return [
    `--font-sans: ${bodyStack}`,
    `--font-serif: ${headStack}`,
    `--font-body: ${bodyStack}`,
    `--font-heading: ${headStack}`,
    `--title-size: ${t.titleSizePx}px`,
    `--h2-size: ${t.h2SizePx}px`,
    `--h3-size: ${t.h3SizePx}px`,
    `--body-size: ${t.bodySizePx}px`,
    `--body-line-height: ${t.lineHeight}`,
    `--paragraph-spacing: ${t.paragraphSpacingPx}px`,
    `--heading-spacing: ${t.headingSpacingPx}px`,
    `--letter-spacing: ${t.letterSpacingEm}em`,
  ].join("; ");
}

export async function getTypographyFn() {
  return loadTypography();
}

export async function getTypographyCssFn() {
  const t = await loadTypography();
  return { css: typographyToCssVars(t), settings: t };
}

export async function saveTypographyFn(userId: string, data: Partial<TypographySettings>) {
    const rows = await q<{ role: string }>(
      `select coalesce(role,'') as role from profiles where user_id = $1 limit 1`,
      [userId],
    );
    const role = text(rows[0]?.role);
    if (role !== "admin" && role !== "super_admin") throw new Error("Admin only");

    const cur = await loadTypography();
    const next: TypographySettings = {
      bodyFont: text(data.bodyFont) || cur.bodyFont,
      headingFont: text(data.headingFont) || cur.headingFont,
      titleSizePx: Math.min(72, Math.max(18, num(data.titleSizePx, cur.titleSizePx))),
      h2SizePx: Math.min(48, Math.max(14, num(data.h2SizePx, cur.h2SizePx))),
      h3SizePx: Math.min(36, Math.max(12, num(data.h3SizePx, cur.h3SizePx))),
      bodySizePx: Math.min(28, Math.max(12, num(data.bodySizePx, cur.bodySizePx))),
      lineHeight: Math.min(2.4, Math.max(1.1, num(data.lineHeight, cur.lineHeight))),
      paragraphSpacingPx: Math.min(48, Math.max(4, num(data.paragraphSpacingPx, cur.paragraphSpacingPx))),
      headingSpacingPx: Math.min(48, Math.max(4, num(data.headingSpacingPx, cur.headingSpacingPx))),
      letterSpacingEm: Math.min(0.2, Math.max(-0.05, num(data.letterSpacingEm, cur.letterSpacingEm))),
      cvBodyFont: text(data.cvBodyFont) || cur.cvBodyFont,
      cvHeadingFont: text(data.cvHeadingFont) || cur.cvHeadingFont,
      cvNameSizePx: Math.min(36, Math.max(14, num(data.cvNameSizePx, cur.cvNameSizePx))),
      cvSectionSizePx: Math.min(18, Math.max(9, num(data.cvSectionSizePx, cur.cvSectionSizePx))),
      cvBodySizePx: Math.min(14, Math.max(8, num(data.cvBodySizePx, cur.cvBodySizePx))),
      cvLineHeight: Math.min(2, Math.max(1.1, num(data.cvLineHeight, cur.cvLineHeight))),
      cvSectionSpacingPx: Math.min(24, Math.max(4, num(data.cvSectionSpacingPx, cur.cvSectionSpacingPx))),
    };

    await q(
      `insert into site_typography (
         id, body_font, heading_font, title_size_px, h2_size_px, h3_size_px, body_size_px,
         line_height, paragraph_spacing_px, heading_spacing_px, letter_spacing_em,
         cv_body_font, cv_heading_font, cv_name_size_px, cv_section_size_px, cv_body_size_px,
         cv_line_height, cv_section_spacing_px, updated_at, updated_by
       ) values (
         'default',$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,now(),$18
       )
       on conflict (id) do update set
         body_font = excluded.body_font,
         heading_font = excluded.heading_font,
         title_size_px = excluded.title_size_px,
         h2_size_px = excluded.h2_size_px,
         h3_size_px = excluded.h3_size_px,
         body_size_px = excluded.body_size_px,
         line_height = excluded.line_height,
         paragraph_spacing_px = excluded.paragraph_spacing_px,
         heading_spacing_px = excluded.heading_spacing_px,
         letter_spacing_em = excluded.letter_spacing_em,
         cv_body_font = excluded.cv_body_font,
         cv_heading_font = excluded.cv_heading_font,
         cv_name_size_px = excluded.cv_name_size_px,
         cv_section_size_px = excluded.cv_section_size_px,
         cv_body_size_px = excluded.cv_body_size_px,
         cv_line_height = excluded.cv_line_height,
         cv_section_spacing_px = excluded.cv_section_spacing_px,
         updated_at = now(),
         updated_by = excluded.updated_by`,
      [
        next.bodyFont,
        next.headingFont,
        next.titleSizePx,
        next.h2SizePx,
        next.h3SizePx,
        next.bodySizePx,
        next.lineHeight,
        next.paragraphSpacingPx,
        next.headingSpacingPx,
        next.letterSpacingEm,
        next.cvBodyFont,
        next.cvHeadingFont,
        next.cvNameSizePx,
        next.cvSectionSizePx,
        next.cvBodySizePx,
        next.cvLineHeight,
        next.cvSectionSpacingPx,
        userId,
      ],
    );
    return { ok: true, settings: next };
}
