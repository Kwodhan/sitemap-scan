import { SitemapScan } from "./SitemapScan";
import { Device } from "./types";

function parseArgs(): { sitemapUrl: string; device: Device } {
    const args = process.argv.slice(2);
    const sitemapUrl = args[0];
    const deviceArg = (args[1] || "desktop") as Device;

    if (!sitemapUrl) {
        console.error("Usage: npm start <sitemap-url> [desktop|mobile|both]");
        process.exit(1);
    }

    if (!["desktop", "mobile", "both"].includes(deviceArg)) {
        console.error("Invalid device. Accepted values: desktop, mobile, both");
        process.exit(1);
    }

    return { sitemapUrl, device: deviceArg };
}

const { sitemapUrl, device } = parseArgs();
new SitemapScan(sitemapUrl, device).run().catch((err) => {
    console.error("Fatal error:", err);
    process.exit(1);
});
