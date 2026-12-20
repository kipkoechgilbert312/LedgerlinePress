export function buildShareUrls(pageUrl: string, text: string) {
  const u = encodeURIComponent(pageUrl);
  const t = encodeURIComponent(text.slice(0, 200));

  return {
    whatsapp: `https://wa.me/?text=${t}%20${u}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    x: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
    telegram: `https://t.me/share/url?url=${u}&text=${t}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    copy: pageUrl,
  };
}
