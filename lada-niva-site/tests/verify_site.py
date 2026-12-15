import functools
import http.server
import re
import socketserver
import threading
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

HTML_PAGES = [
    "index.html",
    "capability.html",
    "models.html",
    "ownership.html",
    "stories.html",
    "testdrive.html",
]

REQUIRED_ASSETS = [
    "css/styles.css",
    "js/main.js",
    "assets/images/hero-niva.jpg",
    "assets/images/niva-mud.jpg",
    "assets/images/niva-legend.jpg",
    "assets/images/niva-bronto.jpg",
    "assets/images/niva-travel.jpg",
    "assets/images/niva-expedition.jpg",
]


class PageAuditor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.lang = None
        self.h1_count = 0
        self.has_header = False
        self.has_nav = False
        self.has_main = False
        self.has_footer = False
        self.has_skip_link = False
        self.imgs = []
        self.links = []
        self.scripts = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = dict(attrs)
        if tag == "html":
            self.lang = attr_map.get("lang")
        elif tag == "h1":
            self.h1_count += 1
        elif tag == "header":
            self.has_header = True
        elif tag == "nav":
            self.has_nav = True
        elif tag == "main":
            self.has_main = True
        elif tag == "footer":
            self.has_footer = True
        elif tag == "a":
            cls = attr_map.get("class") or ""
            href = attr_map.get("href") or ""
            if "skip-link" in cls:
                self.has_skip_link = True
            if href:
                self.links.append(href)
        elif tag == "link":
            href = attr_map.get("href") or ""
            if href:
                self.links.append(href)
        elif tag == "img":
            self.imgs.append((attr_map.get("src") or "", attr_map.get("alt")))
        elif tag == "script":
            src = attr_map.get("src")
            if src:
                self.scripts.append(src)


def relative_luminance(hex_color: str) -> float:
    h = hex_color.lstrip("#")
    rgb = [int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def contrast_ratio(fg: str, bg: str) -> float:
    l1 = relative_luminance(fg)
    l2 = relative_luminance(bg)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def test_files_exist(failures: list[str]) -> None:
    for rel in HTML_PAGES + REQUIRED_ASSETS:
        p = ROOT / rel
        if not p.is_file() or p.stat().st_size == 0:
            failures.append(f"Missing or empty file: {rel}")


def test_html_pages(failures: list[str]) -> str:
    combined_text = []
    for page in HTML_PAGES:
        raw = (ROOT / page).read_text(encoding="utf-8")
        combined_text.append(raw)

        if "<!DOCTYPE html>" not in raw:
            failures.append(f"{page}: missing <!DOCTYPE html>")

        auditor = PageAuditor()
        auditor.feed(raw)

        if auditor.lang != "ru":
            failures.append(f"{page}: expected lang='ru', got {auditor.lang!r}")
        if auditor.h1_count != 1:
            failures.append(f"{page}: expected exactly 1 <h1>, got {auditor.h1_count}")
        for flag, name in [
            (auditor.has_header, "<header>"),
            (auditor.has_nav, "<nav>"),
            (auditor.has_main, "<main>"),
            (auditor.has_footer, "<footer>"),
            (auditor.has_skip_link, ".skip-link"),
        ]:
            if not flag:
                failures.append(f"{page}: missing {name}")

        for src, alt in auditor.imgs:
            if alt is None or not alt.strip():
                failures.append(f"{page}: image {src} missing non-empty alt")
            if not (ROOT / src).is_file():
                failures.append(f"{page}: broken image src '{src}'")

        for href in auditor.links + auditor.scripts:
            if href.startswith(("http://", "https://", "#", "mailto:", "tel:")):
                continue
            target = href.split("#", 1)[0]
            if target and not (ROOT / target).is_file():
                failures.append(f"{page}: broken local reference '{href}'")

        for forbidden in ("lorem ipsum", "TODO", "FIXME"):
            if forbidden.lower() in raw.lower():
                failures.append(f"{page}: contains placeholder '{forbidden}'")

    return "\n".join(combined_text)


def test_facts_and_css(all_html: str, failures: list[str]) -> None:
    for fact in ("1977", "200 мм", "220 мм", "240 мм", "1285", "5300"):
        if fact not in all_html:
            failures.append(f"Verified fact missing from site HTML: {fact}")

    css = (ROOT / "css/styles.css").read_text(encoding="utf-8")
    if ":focus-visible" not in css:
        failures.append("css/styles.css: missing :focus-visible rule")
    if "prefers-reduced-motion" not in css:
        failures.append("css/styles.css: missing prefers-reduced-motion media query")

    # Verify WCAG 2.1 AA (>= 4.5:1) contrast for core design tokens
    pairs = [
        ("text-primary on bg-canvas", "#141916", "#F4F2EC"),
        ("text-secondary on bg-canvas", "#454E48", "#F4F2EC"),
        ("text-primary on bg-muted", "#141916", "#E7E4DA"),
        ("text-on-dark on bg-dark", "#F4F2EC", "#141916"),
        ("text-on-dark-muted on bg-dark", "#C2C9C4", "#141916"),
        ("white on accent-primary", "#FFFFFF", "#B84315"),
        ("white on accent-primary-hover", "#FFFFFF", "#96340E"),
        ("white on accent-taiga", "#FFFFFF", "#264234"),
    ]
    for label, fg, bg in pairs:
        ratio = contrast_ratio(fg, bg)
        if ratio < 4.5:
            failures.append(f"Contrast failure for {label}: {ratio:.2f}:1 (< 4.5:1)")
        else:
            print(f"  [WCAG] {label}: {ratio:.2f}:1 OK")


def test_http_serving(failures: list[str]) -> None:
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, format: str, *args) -> None:
            pass

    handler = functools.partial(QuietHandler, directory=str(ROOT))
    with socketserver.TCPServer(("127.0.0.1", 0), handler) as httpd:
        port = httpd.server_address[1]
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        try:
            for rel in HTML_PAGES + REQUIRED_ASSETS:
                url = f"http://127.0.0.1:{port}/{rel}"
                with urllib.request.urlopen(url, timeout=5) as resp:
                    if resp.status != 200:
                        failures.append(f"HTTP {resp.status} for {rel}")
        finally:
            httpd.shutdown()


def main() -> int:
    failures: list[str] = []
    print("Running LADA Niva static site verification...")
    test_files_exist(failures)
    all_html = test_html_pages(failures)
    test_facts_and_css(all_html, failures)
    test_http_serving(failures)

    if failures:
        print("\nFAILED:")
        for item in failures:
            print(" -", item)
        return 1

    print(f"\nALL CHECKS PASSED: {len(HTML_PAGES)} pages, {len(REQUIRED_ASSETS)} assets, WCAG contrast & HTTP 200 OK.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
