import {PageError, PageResult, ScanReport} from "./types";
import * as fs from "node:fs";
import * as path from "node:path";

export class Reporter {
    private readonly outputPath: string;
    private report: ScanReport;

    constructor(report: ScanReport) {
        this.report = report;
        this.outputPath = path.join(process.cwd(), "report.html");
    }

    update(newResults: PageResult[]): void {
        this.report = {
            ...this.report,
            pages: this.report.results.length + newResults.length,
            errors:
                this.report.errors +
                newResults.reduce((acc, r) => acc + r.errors.length, 0),
            results: [...this.report.results, ...newResults],
        };

        this.generate();
    }

    generate(): void {
        const html = this.buildHtml();
        fs.writeFileSync(this.outputPath, html);
    }

    private get pagesWithErrors(): number {
        return this.report.results.filter((r) => r.errors.length > 0).length;
    }

    private get pagesOk(): number {
        return this.report.pages - this.pagesWithErrors;
    }

    private getBadgeColor(errorCount: number): string {
        if (errorCount === 0) return "#22c55e";
        if (errorCount <= 3) return "#f97316";
        return "#ef4444";
    }

    private getErrorTypeBadge(type: PageError["type"]): string {
        const config = {
            console: { color: "#f97316", label: "Console" },
            network: { color: "#3b82f6", label: "Network" },
            js: { color: "#ef4444", label: "JavaScript" },
            timeout: { color: "#8b5cf6", label: "Timeout" },
        };
        const { color, label } = config[type];
        return `<span style="background:${color};color:white;padding:2px 8px;border-radius:4px;font-size:12px;">${label}</span>`;
    }

    private buildErrorsHtml(errors: PageError[]): string {
        if (errors.length === 0) {
            return `<span style="color:#22c55e">✓ No errors</span>`;
        }
        return errors
            .map(
                (e) => `
        <div style="margin-bottom:6px;">
          ${this.getErrorTypeBadge(e.type)}
          <span style="margin-left:8px;font-size:13px;">${e.message}</span>
        </div>`
            )
            .join("");
    }

    private buildRows(): string {
        return this.report.results
            .map(
                (result) => `
        <tr>
          <td>
            <a href="${result.url}" target="_blank" style="color:#3b82f6;">${result.url}</a>
          </td>
          <td>${result.device === "mobile" ? "📱 Mobile" : "🖥️ Desktop"}</td>
          <td>
            <span style="background:${this.getBadgeColor(result.errors.length)};color:white;padding:2px 10px;border-radius:12px;font-weight:bold;">
              ${result.errors.length}
            </span>
          </td>
          <td>${result.duration}ms</td>
          <td>${result.scannedAt}</td>
          <td>${this.buildErrorsHtml(result.errors)}</td>
        </tr>`
            )
            .join("");
    }

    private buildHtml(): string {
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Sitemap Scan - Report</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, sans-serif; background: #f1f5f9; color: #1e293b; }
    header { background: #1e293b; color: white; padding: 24px 40px; }
    header h1 { font-size: 24px; }
    header p { color: #94a3b8; margin-top: 4px; font-size: 14px; }
    .stats { display: flex; gap: 16px; padding: 24px 40px; }
    .stat { background: white; border-radius: 8px; padding: 20px 28px; flex: 1; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .stat .value { font-size: 32px; font-weight: bold; }
    .stat .label { color: #64748b; font-size: 14px; margin-top: 4px; }
    .container { padding: 0 40px 40px; }
    table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    th { background: #1e293b; color: white; padding: 12px 16px; text-align: left; font-size: 14px; }
    td { padding: 12px 16px; border-bottom: 1px solid #e2e8f0; vertical-align: top; font-size: 14px; }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: #f8fafc; }
  </style>
</head>
<body>
  <header>
    <h1>Sitemap Scan</h1>
    <p>Report generated on ${this.report.date} — ${this.report.sitemapUrl}</p>
  </header>

  <div class="stats">
    <div class="stat">
      <div class="value">${this.report.pages}/${this.report.totalPages} </div>
      <div class="label">Pages scanned</div>
    </div>
    <div class="stat">
      <div class="value" style="color:#ef4444">${this.report.errors}</div>
      <div class="label">Total errors</div>
    </div>
    <div class="stat">
      <div class="value" style="color:#22c55e">${this.pagesOk}</div>
      <div class="label">Pages without errors</div>
    </div>
    <div class="stat">
      <div class="value" style="color:#f97316">${this.pagesWithErrors}</div>
      <div class="label">Pages with errors</div>
    </div>
  </div>

  <div class="container">
    <table>
      <thead>
        <tr>
          <th>URL</th>
          <th>Device</th>
          <th>Errors</th>
          <th>Duration</th>
          <th>Scanned at</th>
          <th>Details</th>
        </tr>
      </thead>
      <tbody>
        ${this.buildRows()}
      </tbody>
    </table>
  </div>
</body>
</html>`;
    }
}
