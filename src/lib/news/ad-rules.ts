/** Pure delivery rules, shared by the server and the tests. */
export const MAX_DAILY_VIEWS_PER_VISITOR = 20;
export const isBot = (ua: string) => !ua || /bot|crawl|spider|slurp|headless|curl|wget|python|preview|lighthouse/i.test(ua);
export const deviceOf = (ua: string) => (/mobi|android|iphone|ipad/i.test(ua) ? "mobile" : "desktop");
export const nairobiDay = (t = Date.now()) => new Date(t + 3 * 3600000).toISOString().slice(0, 10);
