"""Playwright verification for the Route demo at both mobile and desktop widths.

BASE_URL defaults to a local export served under /route-demo; point it at the live
GitHub Pages URL to verify the deployment itself.
"""
import os
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE_URL", "http://localhost:8099/route-demo").rstrip("/")
SHOTS = Path(os.environ.get("SHOT_DIR", "/root/route-demo/shots"))
SHOTS.mkdir(exist_ok=True)

PAGES = [
    ("/", "board"),
    ("/routes", "routes"),
    ("/routes/r-01", "r01"),
    ("/routes/r-02", "r02"),
    ("/routes/r-03", "r03"),
    ("/routes/r-04", "r04"),
    ("/routes/r-05", "r05"),
    ("/routes/r-06", "r06"),
    ("/drivers", "drivers"),
    ("/about", "about"),
]

VIEWPORTS = [("mobile", 390, 844), ("desktop", 1440, 900)]
SCREENSHOT_PAGES = {"board", "r03", "drivers", "about", "routes"}

results = []
link_targets = set()

INFO_JS = """() => {
    const de = document.documentElement;
    const body = getComputedStyle(document.body);
    const sheets = [...document.styleSheets].map(s => s.href).filter(Boolean);
    const banner = document.querySelector('.proto-strip');
    return {
        overflow: de.scrollWidth - de.clientWidth,
        scrollWidth: de.scrollWidth,
        clientWidth: de.clientWidth,
        bodyBg: body.backgroundColor,
        fontFamily: body.fontFamily,
        sheets,
        bannerText: banner ? banner.innerText.replace(/\\s+/g, ' ').trim() : null,
        title: document.title,
        h1: document.querySelector('h1') ? document.querySelector('h1').innerText : null,
        robots: document.querySelector('meta[name="robots"]')
            ? document.querySelector('meta[name="robots"]').getAttribute('content')
            : null,
        icon: document.querySelector('link[rel="icon"]')
            ? document.querySelector('link[rel="icon"]').getAttribute('href')
            : null,
    };
}"""


def check(name, path, width, height):
    errors, bad = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome-stable", args=["--no-sandbox"]
        )
        page = browser.new_page(viewport={"width": width, "height": height})
        page.on("pageerror", lambda exc: errors.append(f"pageerror: {exc}"))
        page.on(
            "console",
            lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None,
        )

        def on_failed(req):
            failure = req.failure or ""
            # Next prefetches every Link; navigation cancels the in-flight
            # prefetches. An aborted prefetch is not a page error.
            if "ERR_ABORTED" in failure:
                return
            errors.append(f"requestfailed: {failure} {req.url}")

        page.on("requestfailed", on_failed)
        page.on(
            "response",
            lambda r: bad.append({"status": r.status, "url": r.url}) if r.status >= 400 else None,
        )

        resp = page.goto(f"{BASE}{path}", wait_until="networkidle")
        status = resp.status if resp else 0
        page.wait_for_timeout(300)
        info = page.evaluate(INFO_JS)

        for href in page.eval_on_selector_all("a[href]", "els => els.map(e => e.getAttribute('href'))"):
            if href and href.startswith("/route-demo"):
                link_targets.add(href.split("#")[0])

        foot_gap = None
        if width < 900 and page.query_selector(".tabbar"):
            page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
            page.wait_for_timeout(250)
            foot_gap = page.evaluate(
                """() => {
                    const last = document.querySelector('.foot__meta');
                    const bar = document.querySelector('.tabbar');
                    return Math.round(bar.getBoundingClientRect().top - last.getBoundingClientRect().bottom);
                }"""
            )

        shot = SHOTS / f"{name}-{width}.png"
        if name in SCREENSHOT_PAGES:
            page.screenshot(path=str(shot), full_page=False)

        results.append(
            {
                "path": path,
                "width": width,
                "status": status,
                "overflow": info["overflow"],
                "bodyBg": info["bodyBg"],
                "fontFamily": info["fontFamily"],
                "stylesheets": len(info["sheets"]),
                "banner": "PROTOTYPE" in (info["bannerText"] or ""),
                "title": info["title"],
                "h1": info["h1"],
                "robots": info["robots"],
                "icon": info["icon"],
                "errors": errors,
                "bad": bad,
                "footGap": foot_gap,
                "shot": str(shot) if shot.exists() else None,
            }
        )
        browser.close()


for page_path, page_name in PAGES:
    for label, w, h in VIEWPORTS:
        check(page_name, page_path, w, h)

print("=" * 120)
print(f"{'route':20} {'w':>5} {'http':>4} {'overflow':>8} {'css':>3} {'banner':>6} {'body bg':>18} {'font':>5} bad err")
print("-" * 120)
for r in results:
    print(
        f"{r['path']:20} {r['width']:>5} {r['status']:>4} {r['overflow']:>8} {r['stylesheets']:>3} "
        f"{str(r['banner']):>6} {r['bodyBg']:>18} {str('Archivo' in r['fontFamily']):>5} "
        f"{len(r['bad']):>3} {len(r['errors']):>3} gap={r['footGap']}"
    )
    for e in r["errors"]:
        print("      ! console/page:", e)
    for b in r["bad"]:
        print("      ! http:", b["status"], b["url"])

print("-" * 120)
fails = [
    r
    for r in results
    if r["status"] != 200
    or r["overflow"] != 0
    or r["stylesheets"] == 0
    or not r["banner"]
    or r["errors"]
    or r["bad"]
    or r["bodyBg"] != "rgb(241, 243, 245)"
    or "Archivo" not in r["fontFamily"]
    or "noindex" not in (r["robots"] or "")
    or r["icon"] != "/route-demo/favicon.svg"
    or (r["footGap"] is not None and r["footGap"] < 0)
]
print(f"checks run: {len(results)} | failures: {len(fails)}")

print("-" * 120)
print("internal links found:", len(link_targets))
link_failures = []
for href in sorted(link_targets):
    href_base = BASE.rsplit("/route-demo", 1)[0]
    try:
        with urllib.request.urlopen(f"{href_base}{href}", timeout=10) as resp:
            code = resp.status
    except Exception as exc:  # noqa: BLE001
        code = str(exc)
    if code != 200:
        link_failures.append((href, code))
print("link failures:", link_failures if link_failures else "none")

print("-" * 120)
print("screenshots:", sorted(p.name for p in SHOTS.glob("*.png")))
print("VERDICT:", "PASS" if not fails and not link_failures else "FAIL")
