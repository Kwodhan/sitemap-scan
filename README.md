# Sitemap Scan

A simple tool to scan all pages from a sitemap.xml and detect errors (console, network, JavaScript, timeouts).

## Installation

```bash
npm install
```

## Usage

```bash
npm start <sitemap-url> [device]
```

### Parameters

- `<sitemap-url>` : URL of your sitemap.xml (required)
- `[device]` : Device type - `desktop`, `mobile`, or `both` (default: `desktop`)

### Examples

```bash
npm start https://example.com/sitemap.xml
npm start https://example.com/sitemap.xml mobile
npm start https://example.com/sitemap.xml both
```

## Output

A detailed HTML report is generated as `report.html` with:
- Total pages scanned and errors found
- Page-by-page error details
- Scan duration and timestamps

## Configuration

Create a `sitemap-scan.config.json` file to exclude specific error patterns:

```json
{
  "ignore": [
    "404 error pattern to ignore",
    "Another pattern to skip"
  ]
}
```

