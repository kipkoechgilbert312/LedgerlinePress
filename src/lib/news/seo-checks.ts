/** Plain writing checks: advice, not a score. Works with HTML or Markdown bodies. */
export const plainText = (body: string) =>
  String(body || "").replace(/<[^>]+>|!\[[^\]]*\]\([^)]*\)|[#*_>`]/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\s+/g, " ").trim();

export function seoChecks(a: { title: string; body: string; description?: string; publishedAt?: string }) {
  const out: string[] = [];
  const words = plainText(a.body).split(" ").length;
  if (a.title.length < 30 || a.title.length > 70) out.push("Aim for a headline of about 30–70 characters.");
  if (a.description !== undefined && a.description.length < 70) out.push("Add a meta description of 70–160 characters.");
  if (words < 300) out.push("The story is short; check it answers the reader’s questions.");
  if (words > 500 && !/<h[23]|^#{2,3} /im.test(a.body)) out.push("Add subheadings to break up the text.");
  if (/!\[\]\(|<img(?![^>]*alt="[^"]+")/i.test(a.body)) out.push("Some images have no alt text.");
  if (!/\/story\/|\/category\//.test(a.body)) out.push("Link to a related story or topic.");
  if (a.publishedAt && Date.now() - Date.parse(a.publishedAt) > 365 * 864e5) out.push("Over a year old: review the facts.");
  return out;
}
