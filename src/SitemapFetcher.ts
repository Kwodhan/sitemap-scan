import axios from "axios";

export class SitemapFetcher {
    constructor(private readonly sitemapUrl: string) {}

    async fetch(): Promise<string[]> {
        console.log(`Fetching sitemap: ${this.sitemapUrl}`);
        const { data } = await axios.get<string>(this.sitemapUrl);
        const matches = data.match(/<loc>(.*?)<\/loc>/g) || [];
        return matches.map((m) => m.replace(/<\/?loc>/g, "").trim());
    }
}
