import { browser } from 'k6/browser';
import { check } from 'k6';
import { Trend } from 'k6/metrics';

const base = 'https://www.christhoodministries.org';
const paths = [
  '/', '/about', '/about/mission', '/about/apostle-dennis', '/about/leadership',
  '/ministries', '/programmes', '/camps', '/events', '/humanitarian', '/give',
  '/visit', '/prayer', '/events/apply', '/events/register', '/programmes/branch/register'
];
const navigationMs = new Trend('browser_navigation_ms', true);
const ttfbMs = new Trend('browser_ttfb_ms', true);
const fcpMs = new Trend('browser_fcp_ms', true);

export const options = {
  scenarios: {
    public_pages: {
      executor: 'shared-iterations',
      vus: 1,
      iterations: 1,
      options: { browser: { type: 'chromium' } },
    },
  },
  thresholds: {
    browser_navigation_ms: ['p(95)<8000'],
  },
};

export default async function () {
  for (const path of paths) {
    const page = await browser.newPage();
    const started = Date.now();
    let status = 0;
    let title = '';
    let timing = {};
    let failure = '';
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      const response = await page.goto(base + path, { waitUntil: 'load', timeout: 45000 });
      status = response ? response.status() : 0;
      title = await page.title();
      timing = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0];
        const paint = performance.getEntriesByType('paint');
        const firstPaint = paint.find((entry) => entry.name === 'first-contentful-paint');
        return {
          ttfb: navigation ? Math.round(navigation.responseStart) : 0,
          domContentLoaded: navigation ? Math.round(navigation.domContentLoadedEventEnd) : 0,
          loadEvent: navigation ? Math.round(navigation.loadEventEnd) : 0,
          fcp: firstPaint ? Math.round(firstPaint.startTime) : 0,
        };
      });
    } catch (error) {
      failure = String(error).slice(0, 240);
    }
    const elapsed = Date.now() - started;
    navigationMs.add(elapsed, { path });
    if (timing.ttfb) ttfbMs.add(timing.ttfb, { path });
    if (timing.fcp) fcpMs.add(timing.fcp, { path });
    check(status, { 'page returned HTTP 2xx/3xx': (code) => code >= 200 && code < 400 });
    console.log(JSON.stringify({ path, status, totalMs: elapsed, ...timing, title, error: failure || undefined }));
    await page.close();
  }
}
