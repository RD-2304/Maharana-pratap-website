# Security and Privacy

## Recent Security Improvements (2026)

- **Content Security Policy Hardening**: Removed the unused external meeting integration and unnecessary form action targets. The policy permits the site's Google Fonts, Wikipedia and Wikimedia Commons, DuckDuckGo, math.js, Free Dictionary, Open Library, and privacy-enhanced YouTube embed.
- **Privacy-Enhanced Video Embed**: The homepage allows frames from `https://www.youtube-nocookie.com` for its featured YouTube video; other pages do not need this frame source.
- **Clickjacking Protection**: Added `frame-ancestors 'none'` directive to prevent the site from being embedded in frames on other domains.
- **MIME Type Sniffing Prevention**: Added `X-Content-Type-Options: nosniff` meta tag to prevent browsers from MIME-sniffing responses.
- **Browser Compatibility**: Added `X-UA-Compatible: IE=edge` meta tag to ensure consistent rendering in Internet Explorer.
- **CSP Consistency**: Aligned CSP directives across all pages (index, biography, timeline, battles, gallery, legacy, contact).

## Protections in the site

- A Content Security Policy limits scripts, frames, media, network calls, and form targets to services the site uses.
- A `no-referrer` policy prevents page addresses from being sent to external services.
- Wikipedia links open without access to the source browser tab.
- The contact interface does not post form content to this website. It validates locally and opens the visitor's configured email app with an encoded draft.

## Deployment requirements

The published site URL indicates GitHub Pages hosting. In the GitHub Pages settings, enable **Enforce HTTPS**.

Some important controls require HTTP response headers and cannot be fully provided by HTML meta tags. If the site is later served through a host or proxy that permits custom headers, configure at least:

```text
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: no-referrer
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://thumb.wikimedia.org https://upload.wikimedia.org; media-src 'self'; connect-src 'self' https://en.wikipedia.org https://commons.wikimedia.org https://api.duckduckgo.com https://api.mathjs.org https://api.dictionaryapi.dev https://openlibrary.org; frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
Permissions-Policy: geolocation=(), payment=(), usb=()
```

Only add `includeSubDomains` to HSTS if all subdomains are HTTPS-ready.

## Contact limits

The current contact feature opens an email draft; it does not provide server-side spam filtering, rate limiting, CAPTCHA, file scanning, or private database storage. Those protections require a contact backend or a trusted form service.
