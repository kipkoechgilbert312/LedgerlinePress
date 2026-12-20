import { useEffect } from "react";

export type AnalyticsScriptsProps = {
  gaId?: string;
  gtmId?: string;
  facebookPixelId?: string;
  clarityProjectId?: string;
  googleAdsId?: string;
  googleAdsConversionLabel?: string;
  oneSignalAppId?: string;
  tiktokPixelId?: string;
  pinterestTagId?: string;
  linkedInPartnerId?: string;
  sendPulseId?: string;
  quantcastPCode?: string;
  customHeadHtml?: string;
  customBodyHtml?: string;
};

/** Publisher analytics stack — IDs from Desk. Loads only after cookie consent = all. */
export function AnalyticsScripts(props: AnalyticsScriptsProps) {
  const {
    gaId, gtmId, facebookPixelId, clarityProjectId, googleAdsId, googleAdsConversionLabel,
    oneSignalAppId, tiktokPixelId, pinterestTagId, linkedInPartnerId, sendPulseId, quantcastPCode,
    customHeadHtml, customBodyHtml,
  } = props;

  useEffect(() => {
    if (typeof document === "undefined") return;
    const consent = typeof localStorage !== "undefined" ? localStorage.getItem("ll-cookie-consent") : null;
    if (consent !== "all") return;

    function injectScript(id: string, src?: string, inline?: string, async = true) {
      if (document.getElementById(id)) return;
      const s = document.createElement("script");
      s.id = id;
      if (async) s.async = true;
      if (src) s.src = src;
      if (inline) s.innerHTML = inline;
      document.head.appendChild(s);
    }

    if (gaId) {
      injectScript("ga4-script", `https://www.googletagmanager.com/gtag/js?id=${gaId}`);
      injectScript("ga4-inline", undefined,
        `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');` +
          (googleAdsId ? `gtag('config','${googleAdsId}');` : ""), false);
    } else if (googleAdsId) {
      injectScript("gads-script", `https://www.googletagmanager.com/gtag/js?id=${googleAdsId}`);
      injectScript("gads-inline", undefined,
        `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${googleAdsId}');` +
          (googleAdsConversionLabel ? `gtag('event','conversion',{'send_to':'${googleAdsId}/${googleAdsConversionLabel}'});` : ""), false);
    }

    if (gtmId) {
      injectScript("gtm-script", undefined,
        `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`, false);
    }

    if (facebookPixelId) {
      injectScript("fb-pixel", undefined,
        `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${facebookPixelId}');fbq('track','PageView');`, false);
    }

    if (clarityProjectId) {
      injectScript("clarity-script", undefined,
        `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","${clarityProjectId}");`, false);
    }

    if (oneSignalAppId) {
      injectScript("onesignal-sdk", "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js");
      injectScript("onesignal-init", undefined,
        `window.OneSignalDeferred=window.OneSignalDeferred||[];OneSignalDeferred.push(async function(OneSignal){await OneSignal.init({appId:"${oneSignalAppId}"});});`, false);
    }

    if (tiktokPixelId) {
      injectScript("tiktok-pixel", undefined,
        `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript";o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load("${tiktokPixelId}");ttq.page()}(window,document,"ttq");`, false);
    }

    if (pinterestTagId) {
      injectScript("pinterest-tag", undefined,
        `!function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var n=window.pintrk;n.queue=[],n.version="3.0";var t=document.createElement("script");t.async=!0,t.src=e;var r=document.getElementsByTagName("script")[0];r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");pintrk('load','${pinterestTagId}');pintrk('page');`, false);
    }

    if (linkedInPartnerId) {
      injectScript("linkedin-insight", undefined,
        `_linkedin_partner_id="${linkedInPartnerId}";window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push(_linkedin_partner_id);(function(){var s=document.getElementsByTagName("script")[0];var b=document.createElement("script");b.type="text/javascript";b.async=true;b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";s.parentNode.insertBefore(b,s)})();`, false);
    }

    if (quantcastPCode) {
      injectScript("quantcast", undefined,
        `var _qevents=_qevents||[];(function(){var e=document.createElement("script");e.src="https://secure.quantserve.com/quant.js";e.async=true;var t=document.getElementsByTagName("script")[0];t.parentNode.insertBefore(e,t)})();_qevents.push({qacct:"${quantcastPCode}"});`, false);
    }

    if (sendPulseId) {
      injectScript("sendpulse", undefined,
        `(function(d,w){var n=d.getElementsByTagName("script")[0],s=d.createElement("script"),f=function(){n.parentNode.insertBefore(s,n);};s.type="text/javascript";s.async=true;s.src="https://web.webpushs.com/js/push/${sendPulseId}";if(w.opera=="[object Opera]"){d.addEventListener("DOMContentLoaded",f,false);}else{f();}})(document,window);`, false);
    }

    if (customHeadHtml && !document.getElementById("custom-analytics-head")) {
      const wrap = document.createElement("div");
      wrap.id = "custom-analytics-head";
      wrap.innerHTML = customHeadHtml;
      Array.from(wrap.childNodes).forEach((node) => {
        if (node.nodeName === "SCRIPT") {
          const s = document.createElement("script");
          const el = node as HTMLScriptElement;
          if (el.src) s.src = el.src;
          else s.textContent = el.textContent;
          document.head.appendChild(s);
        } else document.head.appendChild(node.cloneNode(true));
      });
    }
    if (customBodyHtml && !document.getElementById("custom-analytics-body")) {
      const wrap = document.createElement("div");
      wrap.id = "custom-analytics-body";
      wrap.innerHTML = customBodyHtml;
      document.body.appendChild(wrap);
    }
  }, [gaId, gtmId, facebookPixelId, clarityProjectId, googleAdsId, googleAdsConversionLabel,
    oneSignalAppId, tiktokPixelId, pinterestTagId, linkedInPartnerId, sendPulseId, quantcastPCode,
    customHeadHtml, customBodyHtml]);

  return null;
}
