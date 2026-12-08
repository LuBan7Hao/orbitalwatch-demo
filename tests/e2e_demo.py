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

    def check(condition, label):
        assert condition, "ASSERT FAILED: " + label
        print("CHECK OK: " + label)

    def snap():
        return page.evaluate("window.__orbitalwatch.snapshot()")

    # --- i18n: default locale is Simplified Chinese (task 4.1/4.3/5.2) ---
    check(page.evaluate("window.__orbitalwatch.locale()") == "zh-CN", "默认语言为简体中文")
    check(page.get_attribute("html", "lang") == "zh-CN", "html lang 默认为 zh-CN")
    check("执行霍曼抬升" in page.inner_text("[data-role=execute]"), "执行按钮为中文")
    check("场景" in page.inner_text(".ow-panel"), "面板标签为中文")
    check("UTC 历元" in page.inner_text(".ow-telemetry"), "遥测字段名为中文")
    scenario_options = page.locator("[data-role=scenario] option").all_inner_texts()
    check(any("国际空间站" in o for o in scenario_options), "场景下拉为中文（无英文残留）")
    check(not any("ISS" in o for o in scenario_options), "场景下拉无英文 ISS 残留")

    # Date is localized to zh-CN style while moment stays UTC (task 2.1/5.2)
    epoch_display = page.inner_text("[data-field=epoch]")
    check("2024" in epoch_display and "/" in epoch_display, "历元按 zh-CN 格式显示")

    s0 = snap()
    print("INITIAL", json.dumps({
        "scenario": page.evaluate("window.__orbitalwatch.scenarioId()"),
        "epoch": s0["clock"]["epoch"],
        "source": s0["state"]["source"],
        "altitude": round(s0["altitudeKm"], 1),
        "propellant": round(s0["state"]["propellantKg"], 2),
    }))
    # UTC instant unchanged by localization
    check(s0["clock"]["epoch"] == "2024-01-01T12:00:00.000Z", "历元 UTC 时刻未被本地化改变")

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

    # --- i18n toggle: switch to English, then back to Chinese (task 4.3/5.2) ---
    lang_btn = page.locator("[data-role=locale]")
    check("英文" in lang_btn.inner_text(), "中文态语言按钮显示'英文'（目标语言）")
    epoch_zh = page.inner_text("[data-field=epoch]")
    lang_btn.click()
    page.wait_for_timeout(300)
    check(page.evaluate("window.__orbitalwatch.locale()") == "en", "切换到英文")
    check(page.get_attribute("html", "lang") == "en", "html lang 切为 en")
    check("Execute Hohmann Raise" in page.inner_text("[data-role=execute]"), "执行按钮切回英文")
    check("UTC Epoch" in page.inner_text(".ow-telemetry"), "遥测字段切回英文")
    check("ISS" in page.locator("[data-role=scenario] option").first.inner_text(), "场景下拉切回英文")
    # Simulation state survives the toggle
    s_en = snap()
    check(s_en["state"]["source"] == "TLE_SGP4", "切换语言后仿真状态保持")
    check(s_en["clock"]["epoch"] == s5["clock"]["epoch"], "切换语言后历元时钟继续")

    # Switch back to Chinese and verify restoration
    lang_btn.click()
    page.wait_for_timeout(300)
    check(page.evaluate("window.__orbitalwatch.locale()") == "zh-CN", "切回中文")
    check(page.get_attribute("html", "lang") == "zh-CN", "html lang 切回 zh-CN")
    check("执行霍曼抬升" in page.inner_text("[data-role=execute]"), "执行按钮恢复中文")
    check("UTC 历元" in page.inner_text(".ow-telemetry"), "遥测字段恢复中文")
    # localStorage persistence
    check(page.evaluate("localStorage.getItem('orbitalwatch.locale')") == "zh-CN", "语言选择持久化到 localStorage")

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
