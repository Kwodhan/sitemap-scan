import { Browser } from "playwright";
import { PageResult } from "./types";
import { PageScanner } from "./PageScanner";
import { Config } from "./Config";
import { Reporter } from "./Reporter";

export class Crawler {
    private readonly CONCURRENCY = 5;
    private readonly REPORT_EVERY = 5;
    private readonly scanner: PageScanner;

    constructor(
        private readonly browser: Browser,
        private readonly config: Config,
        private readonly reporter: Reporter
    ) {
        this.scanner = new PageScanner(browser, config);
    }

    async run(
        urls: string[],
        devices: ("desktop" | "mobile")[]
    ): Promise<PageResult[]> {
        const tasks: Array<() => Promise<PageResult>> = [];

        for (const url of urls) {
            for (const device of devices) {
                tasks.push(() => this.scanner.scan(url, device));
            }
        }

        const allResults: PageResult[] = [];
        const buffer: PageResult[] = [];

        for (let i = 0; i < tasks.length; i += this.CONCURRENCY) {
            const batch = tasks.slice(i, i + this.CONCURRENCY);
            const batchResults = await Promise.all(batch.map((t) => t()));

            allResults.push(...batchResults);
            buffer.push(...batchResults);

            console.log(`${allResults.length}/${tasks.length} pages scanned`);

            if (buffer.length >= this.REPORT_EVERY) {
                this.reporter.update(buffer.splice(0, buffer.length));
            }
        }

        // Flush remaining pages from buffer
        if (buffer.length > 0) {
            this.reporter.update(buffer);
        }

        return allResults;
    }
}
