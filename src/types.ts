export type Device = "desktop" | "mobile" | "both";

export interface PageError {
    type: "console" | "network" | "js" | "timeout";
    message: string;
    url?: string;
    status?: number;
}

export interface PageResult {
    url: string;
    device: "desktop" | "mobile";
    errors: PageError[];
    duration: number;
    scannedAt: string;
}

export interface ScanReport {
    sitemapUrl: string;
    date: string;
    pages: number;
    totalPages: number;
    errors: number;
    results: PageResult[];
}
