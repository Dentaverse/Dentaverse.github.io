/*
 * Dentaverse Library — القياس والتحليلات / Analytics & error tracking
 * =====================================================================
 * كل المعرفات فارغة افتراضيًا: لا يعمل أي شيء ولا يُرسل أي بيانات
 * حتى يضع عبدالله معرفاته الحقيقية هنا. All IDs are empty by default:
 * nothing loads and nothing is sent until real IDs are filled in.
 *
 * خطوة الإدراج الواحدة (تُعمل مرة عند التفعيل، في index.html وكل صفحة
 * قالب): أضف قبل </body>:
 *   <script src="/vma2a/analytics.js" defer></script>
 * One-time insertion step (when activating, in index.html and the page
 * template), right before </body>:
 *   <script src="/vma2a/analytics.js" defer></script>
 *
 * Google Search Console: التحقق يكون بوسم meta في <head> الصفحة الرئيسية
 * (لا يمكن من هذا الملف). الصق القيمة التي يعطيها Search Console هنا:
 *   <meta name="google-site-verification" content="الصق_القيمة_هنا">
 * Search Console verification is a <head> meta tag on the homepage
 * (cannot be done from this file). Paste the value Search Console gives:
 *   <meta name="google-site-verification" content="PASTE_VALUE_HERE">
 */
(function () {
  'use strict';

  var CONFIG = {
    // GA4: من Google Analytics ← Admin ← Data streams ← Measurement ID
    // شكله: G-XXXXXXXXXX
    GA4_MEASUREMENT_ID: '',

    // Microsoft Clarity: من clarity.microsoft.com ← Settings ← Setup
    // شكله: سلسلة قصيرة مثل abcdef1234
    CLARITY_PROJECT_ID: '',

    // Sentry: من sentry.io ← Project ← Settings ← Client Keys (DSN)
    // شكله: https://xxxx@o000000.ingest.sentry.io/0000000
    SENTRY_DSN: '',
  };

  function loadScript(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
    return s;
  }

  var doNotTrack =
    navigator.doNotTrack === '1' || window.doNotTrack === '1';

  // ---- Google Analytics 4 -------------------------------------------------
  if (CONFIG.GA4_MEASUREMENT_ID && !doNotTrack) {
    loadScript(
      'https://www.googletagmanager.com/gtag/js?id=' +
        encodeURIComponent(CONFIG.GA4_MEASUREMENT_ID)
    );
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', CONFIG.GA4_MEASUREMENT_ID, {
      anonymize_ip: true,
    });
  }

  // ---- Microsoft Clarity (خرائط حرارة وتسجيل جلسات) ----------------------
  if (CONFIG.CLARITY_PROJECT_ID && !doNotTrack) {
    window.clarity =
      window.clarity ||
      function () {
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
    loadScript(
      'https://www.clarity.ms/tag/' +
        encodeURIComponent(CONFIG.CLARITY_PROJECT_ID)
    );
  }

  // ---- Sentry (تتبع أخطاء الجافاسكربت) ------------------------------------
  // ملحوظة: يُفضّل تثبيت إصدار الـ SDK عند التفعيل بدل latest.
  // Note: pin the SDK version when activating instead of using latest.
  if (CONFIG.SENTRY_DSN) {
    var sentryScript = loadScript(
      'https://browser.sentry-cdn.com/8.0.0/bundle.min.js'
    );
    sentryScript.onload = function () {
      if (window.Sentry) {
        window.Sentry.init({
          dsn: CONFIG.SENTRY_DSN,
          tracesSampleRate: 0.1,
        });
      }
    };
  }
})();
