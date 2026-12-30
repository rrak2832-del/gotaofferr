/**
 * Page-level (Auto Ads) AdSense is off.
 *
 * The Auto Ads script appends an <ins class="adsbygoogle adsbygoogle-noablate">
 * and an <iframe> straight into <body>. React hydrates the document, so those
 * nodes are body children it never rendered and it throws hydration error #418
 * on every page. There are no manual <ins> units in the app yet, so turning the
 * page-level script off removes ads rather than relocating them. Flip this to
 * true only together with manual ad units rendered by React.
 */
export const AUTO_ADS_ENABLED = false;
