import { chromium, expect } from '@playwright/test';

const paths = ['/', '/school-profile', '/board-of-directors', '/academics', '/admissions', '/mandarin-program', '/news', '/resources', '/staff', '/facilities', '/university-admission', '/contact', '/id/contact', '/zh/contact'];
const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const failures = [];

try {
    for (const viewport of viewports) {
        const page = await browser.newPage({ viewport });

        for (const path of paths) {
            const response = await page.goto(`http://localhost:8000${path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
            expect(response.status(), path).toBe(200);

            const result = await page.evaluate(async () => {
                window.scrollTo(0, 600);
                await new Promise(resolve => setTimeout(resolve, 200));

                return {
                    headerTop: document.querySelector('header').getBoundingClientRect().top,
                    scrollY: window.scrollY,
                    hasHorizontalScroll: document.documentElement.scrollWidth > innerWidth,
                };
            });

            if (result.scrollY === 0 || result.headerTop !== 0 || result.hasHorizontalScroll) {
                failures.push(`${viewport.width}px ${path}: ${JSON.stringify(result)}`);
            }
        }

        await page.close();
    }

    expect(failures).toEqual([]);
    console.log(`PASS: Header stays at the top on ${paths.length} pages at ${viewports.length} viewport sizes`);
} finally {
    await browser.close();
}
