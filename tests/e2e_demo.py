"""Headless end-to-end verification of the OrbitalWatch demo."""
import json
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:4173/"
CHROME = r"C:\Users\49587\AppData\Local\Google\Chrome\Application\chrome.exe"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path=CHROME)
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    errors = []
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text} @ {msg.location}") if msg.type == "error" else None)
    page.on("pageerror", lambda exc: errors.append(f"pageerror: {exc}"))
    page.on("response", lambda resp: errors.append(f"HTTP {resp.status}: {resp.url}") if resp.status >= 400 else None)

    page.on("requestfailed", lambda req: errors.append(f"requestfailed: {req.url} {req.failure}"))
    page.goto(URL, wait_until="networkidle")
    page.wait_for_function("window.__orbitalwatch !== undefined", timeout=15000)
    page.wait_for_timeout(1500)

    def snap():
        return page.evaluate("window.__orbitalwatch.snapshot()")

    s0 = snap()
    print("INITIAL", json.dumps({
        "scenario": page.evaluate("window.__orbitalwatch.scenarioId()"),
        "epoch": s0["clock"]["epoch"],
        "source": s0["state"]["source"],
        "altitude": round(s0["altitudeKm"], 1),
        "propellant": round(s0["state"]["propellantKg"], 2),
    }))

    # Scenario switching
    page.select_option("[data-role=scenario]", "geo-comsat")
    page.wait_for_timeout(500)
    s1 = snap()
    print("GEO", json.dumps({
        "scenario": page.evaluate("window.__orbitalwatch.scenarioId()"),
        "altitude": round(s1["altitudeKm"], 1),
        "source": s1["state"]["source"],
    }))

    page.select_option("[data-role=scenario]", "iss-leo")
    page.wait_for_timeout(500)
    s2 = snap()
    print("BACK_LEO", json.dumps({
        "scenario": page.evaluate("window.__orbitalwatch.scenarioId()"),
        "altitude": round(s2["altitudeKm"], 1),
        "source": s2["state"]["source"],
    }))

    # Play at 60x and execute a Hohmann raise
    page.select_option("[data-role=rate]", "60")
    page.click("[data-role=play]")
    page.fill("[data-role=altitude]", "800")
    page.click("[data-role=execute]")
    page.wait_for_timeout(4000)

    s3 = snap()
    print("AFTER_BURN", json.dumps({
        "epoch": s3["clock"]["epoch"],
        "source": s3["state"]["source"],
        "altitude": round(s3["altitudeKm"], 1),
        "propellant": round(s3["state"]["propellantKg"], 2),
        "maneuver_status": (s3.get("activeManeuver") or {}).get("status"),
        "playing": s3["clock"]["playing"],
    }))

    # Verify no snap-back: continue playing and confirm source stays POST_MANEUVER_KEPLER
    page.wait_for_timeout(3000)
    s4 = snap()
    print("LATER", json.dumps({
        "source": s4["state"]["source"],
        "altitude": round(s4["altitudeKm"], 1),
        "propellant": round(s4["state"]["propellantKg"], 2),
    }))

    # Reset to TLE
    page.click("[data-role=reset-tle]")
    page.wait_for_timeout(500)
    s5 = snap()
    print("RESET", json.dumps({
        "source": s5["state"]["source"],
        "altitude": round(s5["altitudeKm"], 1),
        "propellant": round(s5["state"]["propellantKg"], 2),
    }))

    # Screenshot + UI presence checks
    page.screenshot(path="tests/e2e_demo.png", full_page=False)
    print("UI", json.dumps({
        "panels": page.locator(".ow-panel").count(),
        "telemetry": page.locator(".ow-telemetry").count(),
        "disclaimers": page.locator(".ow-disclaimer-line").count(),
        "post_warning_visible": page.locator("[data-role=post-warning]").is_visible(),
    }))
    print("ERRORS", json.dumps(errors))
    browser.close()
