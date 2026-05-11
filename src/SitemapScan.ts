import {chromium} from "playwright";
import {Device, ScanReport} from "./types";
import {SitemapFetcher} from "./SitemapFetcher";
import {Crawler} from "./Crawler";
import {Reporter} from "./Reporter";
import {Config} from "./Config";

export class SitemapScan {
    private readonly devicesToScan: ("desktop" | "mobile")[];
    private readonly config: Config;

    constructor(
        private readonly sitemapUrl: string,
        private readonly device: Device
    ) {
        this.devicesToScan = device === "both" ? ["desktop", "mobile"] : [device];
        this.config = new Config();
    }

    async run(): Promise<void> {
        const urls = await new SitemapFetcher(this.sitemapUrl).fetch();

        if (urls.length === 0) {
            console.error("No URLs found in the sitemap");
            process.exit(1);
        }

        console.log(
            `${urls.length} URLs found — devices: ${this.devicesToScan.join(", ")}`
        );

        const initialReport: ScanReport = {
            sitemapUrl: this.sitemapUrl,
            date: new Date().toLocaleString("fr-FR"),
            pages: 0,
            totalPages: urls.length * this.devicesToScan.length,
            errors: 0,
            results: [],
        };

        const reporter = new Reporter(initialReport);
        const browser = await chromium.launch();

        await new Crawler(browser, this.config, reporter).run(
            urls,
            this.devicesToScan
        );

        await browser.close();
    }
}
