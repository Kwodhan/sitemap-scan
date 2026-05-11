import fs from "node:fs";
import path from "node:path";

interface SitemapScanConfig {
    ignore: string[];
}

export class Config {
    private static readonly CONFIG_PATH = path.resolve(
        process.cwd(),
        "sitemap-scan.config.json"
    );

    private readonly config: SitemapScanConfig;

    constructor() {
        this.config = this.load();
    }

    private load(): SitemapScanConfig {
        if (!fs.existsSync(Config.CONFIG_PATH)) {
            console.log("No sitemap-scan.config.json file found, no exclusions applied");
            return { ignore: [] };
        }

        console.log("Loading sitemap-scan.config.json");
        const raw = fs.readFileSync(Config.CONFIG_PATH, "utf-8");
        return JSON.parse(raw) as SitemapScanConfig;
    }

    shouldIgnore(message: string): boolean {
        return this.config.ignore.some((pattern) => message.includes(pattern));
    }
}
