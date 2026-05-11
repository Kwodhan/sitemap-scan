import {Browser, BrowserContext, devices as playwrightDevices} from "playwright";
import {PageError, PageResult} from "./types";
import {Config} from "./Config";

export class PageScanner {
    private readonly DESKTOP_VIEWPORT = {width: 1440, height: 1080};

    constructor(
        private readonly browser: Browser,
        private readonly config: Config
    ) {
    }

    private readonly MAX_RETRIES = 3;

    async scan(url: string, device: "desktop" | "mobile"): Promise<PageResult> {
        let lastResult: PageResult | null = null;

        for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
            try {
                const result = await this.doScan(url, device);
                lastResult = result;

                if (result.errors.length === 0 || attempt === this.MAX_RETRIES) {
                    return result;
                }

                console.warn(`Errors on ${url} (${device}), retry ${attempt}/${this.MAX_RETRIES}...`);
                await new Promise((r) => setTimeout(r, 2000 * attempt));
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                console.warn(`Timeout on ${url} (${device}), retry ${attempt}/${this.MAX_RETRIES}...`);

                if (attempt === this.MAX_RETRIES) {
                    return {
                        url,
                        device,
                        errors: [{ type: "timeout", message }],
                        duration: 0,
                        scannedAt: new Date().toLocaleString("fr-FR"),
                    };
                }

                await new Promise((r) => setTimeout(r, 2000 * attempt));
            }
        }

        return lastResult!;
    }

    async doScan(url: string, device: "desktop" | "mobile"): Promise<PageResult> {
        const start = Date.now();
        const errors: PageError[] = [];

        const context: BrowserContext =
            device === "mobile"
                ? await this.browser.newContext({...playwrightDevices["iPhone 15 Pro Max"]})
                : await this.browser.newContext({viewport: this.DESKTOP_VIEWPORT});

        const page = await context.newPage();

        page.on("console", (msg) => {
            if (msg.type() === "error") {
                const message = msg.text();
                if (!this.config.shouldIgnore(message)) {
                    errors.push({type: "console", message});
                }
            }
        });

        page.on("pageerror", (err) => {
            const message = err.message;
            if (!this.config.shouldIgnore(message)) {
                errors.push({type: "js", message});
            }
        });

        page.on("response", (response) => {
            if (response.status() >= 400) {
                const message = `${response.status()} - ${response.url()}`;
                if (!this.config.shouldIgnore(message)) {
                    errors.push({
                        type: "network",
                        message,
                        url: response.url(),
                        status: response.status(),
                    });
                }
            }
        });

        await page.goto(url, {waitUntil: "networkidle", timeout: 30000});
        await context.close();

        return {url, device, errors, duration: Date.now() - start, scannedAt: new Date().toLocaleString("fr-FR")};
    }
}
