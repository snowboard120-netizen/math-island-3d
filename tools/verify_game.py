#!/usr/bin/env python3
"""Automated playtest & desktop/mobile/landscape screenshot verifier for Math Island 3D.

Inspired by HKUDS/Game-Anything's `ga verify` and `ga shots` workflow.
Requires Python Playwright (`playwright`) with Chromium or Google Chrome.
"""
import argparse
import functools
import http.server
import json
import socketserver
import threading
import time
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

STAGES = [
    "sky",
    "pyramid",
    "lava",
    "ocean",
    "balance",
    "clockwork",
    "frost",
    "harbor",
    "skyline",
    "citadel",
    "carnival",
]


def start_server(root_dir: Path):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root_dir))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def wait_frames(page, count: int = 8):
    page.evaluate(
        f"""() => new Promise(resolve => {{
            let n = {count};
            function step() {{ if (--n <= 0) resolve(); else requestAnimationFrame(step); }}
            requestAnimationFrame(step);
        }})"""
    )


def canvas_non_blank(shot_path: Path) -> dict:
    with Image.open(shot_path) as img:
        rgb = img.convert("RGB")
        w, h = rgb.size
        box = (w // 4, h // 4, (w * 3) // 4, (h * 3) // 4)
        extrema = rgb.crop(box).getextrema()
        spread = sum(hi - lo for lo, hi in extrema)
        return {"ok": w > 100 and h > 100 and spread > 30, "width": w, "height": h, "colorSpread": spread}


def check_right_gutter(shot_path: Path) -> dict:
    """Detect the BUG-01 dark #0f172a right-edge gutter strip on screenshots."""
    with Image.open(shot_path) as img:
        rgb = img.convert("RGB")
        w, h = rgb.size
        y_mid = h // 2
        gutter_px = 0
        # Walk inward from right edge while pixels match #0f172a (15, 23, 42)
        for x in range(w - 1, max(w - 32, 0), -1):
            r, g, b = rgb.getpixel((x, y_mid))
            if abs(r - 15) <= 2 and abs(g - 23) <= 2 and abs(b - 42) <= 2:
                gutter_px += 1
            else:
                break
        return {"ok": gutter_px <= 1, "rightGutterPx": gutter_px}


def check_bright_saturation(shot_path: Path, max_white_ratio: float = 0.45) -> dict:
    """Check if snow/frost or overexposed scene blows out to pure white."""
    with Image.open(shot_path) as img:
        rgb = img.convert("RGB")
        w, h = rgb.size
        # Sample central gameplay band avoiding top HUD and bottom touch controls
        crop = rgb.crop((0, int(h * 0.16), w, int(h * 0.78))).resize((160, 90))
        pixels = list(crop.getdata())
        white_count = sum(1 for r, g, b in pixels if r >= 248 and g >= 248 and b >= 248)
        ratio = white_count / max(len(pixels), 1)
        return {
            "ok": ratio <= max_white_ratio,
            "whitePixelRatio": round(ratio, 4),
            "threshold": max_white_ratio,
        }


def check_canvas_and_hud_bounds(page) -> dict:
    return page.evaluate(
        """() => {
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const canvas = document.getElementById('gl')?.getBoundingClientRect();
            const hudTop = document.getElementById('hud-top')?.getBoundingClientRect();
            const menuBtn = document.getElementById('btn-menu-toggle')?.getBoundingClientRect();
            const canvasOk = !!canvas && Math.abs(canvas.width - vw) <= 2 && Math.abs(canvas.height - vh) <= 2;
            const hudOk = !!hudTop && hudTop.right <= vw + 2 && hudTop.left >= -2;
            const menuOk = !!menuBtn && menuBtn.right <= vw + 2 && menuBtn.left >= -2;
            const docNoOverflow = document.documentElement.scrollWidth <= vw + 2;
            return {
                ok: canvasOk && hudOk && menuOk && docNoOverflow,
                vw, vh,
                canvasWidth: canvas ? Math.round(canvas.width) : 0,
                canvasHeight: canvas ? Math.round(canvas.height) : 0,
                hudRight: hudTop ? Math.round(hudTop.right) : 0,
                menuBtnRight: menuBtn ? Math.round(menuBtn.right) : 0,
                docScrollWidth: document.documentElement.scrollWidth,
                canvasOk, hudOk, menuOk, docNoOverflow,
            };
        }"""
    )


def check_modal_overflow(page, label: str = "modal") -> dict:
    return page.evaluate(
        """(lbl) => {
            const card = document.querySelector('#modal-overlay:not(.hidden) .modal-card');
            if (!card) return { ok: true, label: lbl, skipped: true };
            const overflowX = card.scrollWidth > card.clientWidth + 2;
            const cloudStatus = card.querySelector('.cloud-bar-status');
            const cloudOverflow = cloudStatus ? (cloudStatus.scrollWidth > cloudStatus.clientWidth + 4 && getComputedStyle(cloudStatus).whiteSpace === 'nowrap') : false;
            return {
                ok: !overflowX && !cloudOverflow,
                label: lbl,
                scrollWidth: card.scrollWidth,
                clientWidth: card.clientWidth,
                cloudOverflow,
            };
        }""",
        label,
    )


def check_label_overlaps(page) -> dict:
    """Measure .world-tag vs .world-tag and .world-tag vs #quest-box overlaps (warning info)."""
    return page.evaluate(
        """() => {
            const tags = Array.from(document.querySelectorAll('#world-labels .world-tag'))
                .filter(el => getComputedStyle(el).display !== 'none' && parseFloat(getComputedStyle(el).opacity || '1') > 0.4)
                .map(el => ({ text: (el.textContent || '').trim().slice(0, 18), r: el.getBoundingClientRect() }))
                .filter(x => x.r.width > 0 && x.r.height > 0);
            const questEl = document.getElementById('quest-box');
            const qr = (questEl && getComputedStyle(questEl).display !== 'none') ? questEl.getBoundingClientRect() : null;
            const overlaps = [];
            for (let i = 0; i < tags.length; i++) {
                for (let j = i + 1; j < tags.length; j++) {
                    const a = tags[i].r, b = tags[j].r;
                    if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) {
                        overlaps.push(`${tags[i].text} <-> ${tags[j].text}`);
                    }
                }
            }
            const questOverlaps = [];
            if (qr) {
                for (const t of tags) {
                    const a = t.r;
                    if (a.left < qr.right && a.right > qr.left && a.top < qr.bottom && a.bottom > qr.top) {
                        questOverlaps.push(t.text);
                    }
                }
            }
            return {
                ok: true,
                tagCount: tags.length,
                overlapCount: overlaps.length,
                questOverlapCount: questOverlaps.length,
                sampleOverlaps: overlaps.slice(0, 5),
                sampleQuestOverlaps: questOverlaps.slice(0, 5),
            };
        }"""
    )


def check_touch_layout(page, check_dialogue: bool = False, expect_hidden_desktop: bool = False) -> dict:
    return page.evaluate(
        """({ checkDialogue, expectHiddenDesktop }) => {
            const vw = window.innerWidth;
            const pad = document.getElementById('touch-pad');
            const padDisplay = pad ? getComputedStyle(pad).display : 'none';
            if (expectHiddenDesktop) {
                return { ok: padDisplay === 'none', padDisplay, mode: 'desktop-hidden' };
            }
            const joy = document.getElementById('joystick-base')?.getBoundingClientRect();
            const jmp = document.getElementById('btn-jump')?.getBoundingClientRect();
            if (!joy || !jmp || joy.width === 0 || jmp.width === 0) {
                return { ok: false, reason: 'missing or hidden touch controls', padDisplay };
            }
            const joyLeft = joy.right < vw / 2;
            const jmpRight = jmp.left > vw / 2;
            const noOverlap = joy.right < jmp.left;
            let dlgClear = true;
            if (checkDialogue) {
                const dlg = document.getElementById('dialogue-box');
                if (dlg && getComputedStyle(dlg).display !== 'none') {
                    const dr = dlg.getBoundingClientRect();
                    dlgClear = dr.bottom <= joy.top + 1 && dr.bottom <= jmp.top + 1;
                }
            }
            return { ok: joyLeft && jmpRight && noOverlap && dlgClear, joyLeft, jmpRight, noOverlap, dlgClear, joyWidth: Math.round(joy.width) };
        }""",
        {"checkDialogue": check_dialogue, "expectHiddenDesktop": expect_hidden_desktop},
    )


def run_verify(out_dir: Path, root_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    httpd, port = start_server(root_dir)
    base_url = f"http://127.0.0.1:{port}/index.html"
    report = {
        "url": base_url,
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "consoleErrors": [],
        "pageErrors": [],
        "checks": {},
        "warnings": [],
        "shots": [],
    }

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                args=[
                    "--use-gl=angle",
                    "--use-angle=swiftshader",
                    "--enable-webgl",
                    "--enable-unsafe-swiftshader",
                    "--ignore-gpu-blocklist",
                ],
            )

            # Desktop pass (1280x720)
            ctx = browser.new_context(viewport={"width": 1280, "height": 720})
            page = ctx.new_page()
            page.on("console", lambda m: report["consoleErrors"].append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: report["pageErrors"].append(str(e)))

            page.goto(base_url, wait_until="domcontentloaded")
            wait_frames(page, 10)
            shot = out_dir / "desktop-title.png"
            page.screenshot(path=str(shot))
            report["shots"].append(str(shot.name))
            report["checks"]["desktopTitleCanvas"] = canvas_non_blank(shot)
            report["checks"]["desktopTitleOverflow"] = check_modal_overflow(page, "desktop-title")

            # Verify dynamic stage options match STAGES (11 stages)
            dom_stages = page.evaluate(
                "() => Array.from(document.querySelectorAll('#map-select option')).map(o => o.value)"
            )
            report["checks"]["stageCount11"] = {
                "ok": len(dom_stages) == 11 and set(dom_stages) == set(STAGES),
                "stages": dom_stages,
            }

            # Verify nickname input + Random button flow on start modal
            name_before = page.input_value("#nickname-input")
            page.click("#btn-rand-name")
            wait_frames(page, 3)
            name_rand = page.input_value("#nickname-input")
            page.fill("#nickname-input", "星光勇者")
            wait_frames(page, 2)
            report["checks"]["nicknameRandomFlow"] = {
                "ok": bool(name_rand.strip()) and name_rand != name_before,
                "before": name_before,
                "rand": name_rand,
            }

            # Start game & verify NO opening auto-dialogue or startup controls-help hint
            page.click("#btn-start")
            wait_frames(page, 10)
            startup_hints = page.evaluate(
                """() => {
                    const dlg = document.getElementById('dialogue-box');
                    const help = document.getElementById('controls-help');
                    const dlgOpen = dlg ? dlg.classList.contains('show') || getComputedStyle(dlg).display !== 'none' : false;
                    const helpShown = help ? getComputedStyle(help).display !== 'none' && (help.textContent || '').trim().length > 0 : false;
                    const hudName = (document.getElementById('hud-player')?.textContent || '').trim();
                    return { ok: !dlgOpen && !helpShown && hudName.includes('星光勇者'), dlgOpen, helpShown, hudName };
                }"""
            )
            report["checks"]["noStartupHintAndNickname"] = startup_hints

            page.keyboard.down("KeyW")
            wait_frames(page, 12)
            page.keyboard.up("KeyW")
            page.keyboard.press("Space")
            wait_frames(page, 8)
            shot = out_dir / "desktop-sky-play.png"
            page.screenshot(path=str(shot))
            report["shots"].append(str(shot.name))
            report["checks"]["desktopSkyCanvas"] = canvas_non_blank(shot)
            report["checks"]["desktopSkyBounds"] = check_canvas_and_hud_bounds(page)
            report["checks"]["desktopTouchHidden"] = check_touch_layout(page, check_dialogue=False, expect_hidden_desktop=True)

            # Helper to ensure collapsible menu drawer is open when interacting with drawer items
            def open_drawer(pg):
                is_hidden = pg.evaluate("() => document.getElementById('hud-menu-drawer')?.classList.contains('hidden')")
                if is_hidden:
                    pg.click("#btn-menu-toggle")
                    wait_frames(pg, 3)

            # Verify drawer starts collapsed and #joy-zone exists
            report["checks"]["drawerCollapsedAndJoyZone"] = page.evaluate(
                """() => {
                    const dr = document.getElementById('hud-menu-drawer');
                    const jz = document.getElementById('joy-zone');
                    return {
                        ok: !!(dr && dr.classList.contains('hidden') && jz),
                        drawerHidden: dr ? dr.classList.contains('hidden') : false,
                        hasJoyZone: !!jz,
                    };
                }"""
            )

            # Open drawer screenshot & overflow check
            open_drawer(page)
            shot = out_dir / "desktop-drawer.png"
            page.screenshot(path=str(shot))
            report["shots"].append(str(shot.name))
            report["checks"]["desktopDrawerOverflow"] = page.evaluate(
                """() => {
                    const dr = document.getElementById('hud-menu-drawer');
                    if (!dr) return { ok: false, reason: 'missing drawer' };
                    const rect = dr.getBoundingClientRect();
                    return {
                        ok: dr.scrollWidth <= dr.clientWidth + 2 && rect.right <= window.innerWidth + 2,
                        scrollWidth: dr.scrollWidth,
                        clientWidth: dr.clientWidth,
                        right: Math.round(rect.right),
                    };
                }"""
            )

            # Language toggle check (inside drawer)
            before_lang = page.text_content("#btn-lang")
            page.click("#btn-lang")
            wait_frames(page, 4)
            after_lang = page.text_content("#btn-lang")
            report["checks"]["langToggle"] = {"before": before_lang, "after": after_lang, "ok": before_lang != after_lang}
            page.click("#btn-lang")  # restore zh
            wait_frames(page, 4)

            # Home button reopens start modal with persisted nickname (in-session)
            open_drawer(page)
            page.click("#btn-home")
            wait_frames(page, 4)
            report["checks"]["homeReopensStartModal"] = {
                "ok": page.is_visible("#nickname-input") and page.input_value("#nickname-input") == "星光勇者",
            }
            report["checks"]["charPicker8"] = page.evaluate(
                """() => {
                    const n = document.querySelectorAll('.char-pick-row button, .char-pick').length;
                    return { ok: n >= 8, count: n };
                }"""
            )
            page.click("#btn-start")
            wait_frames(page, 4)

            # Shop modal check + tabs (hats, wands, trails, pets if present)
            open_drawer(page)
            page.click("#btn-shop")
            wait_frames(page, 4)
            shot = out_dir / "desktop-shop.png"
            page.screenshot(path=str(shot))
            report["shots"].append(str(shot.name))
            report["checks"]["shopModalOpen"] = page.is_visible("#modal-overlay")
            report["checks"]["shopOverflow"] = check_modal_overflow(page, "shop")

            # Click through shop tabs (hats, wands, trails, pets) if present
            tab_buttons = page.locator("#modal-content .tab-btn")
            tab_count = tab_buttons.count()
            shop_tabs_shot = []
            for idx in range(tab_count):
                btn = tab_buttons.nth(idx)
                tab_attr = (btn.get_attribute("data-tab") or btn.text_content() or f"tab{idx}").strip()
                btn_lower = tab_attr.lower()
                if any(k in btn_lower for k in ("hat", "wand", "trail", "pet", "帽", "杖", "尾", "寵")):
                    btn.click()
                    wait_frames(page, 3)
                    safe_name = (
                        "hats" if ("hat" in btn_lower or "帽" in btn_lower)
                        else "wands" if ("wand" in btn_lower or "杖" in btn_lower)
                        else "trails" if ("trail" in btn_lower or "尾" in btn_lower)
                        else "pets" if ("pet" in btn_lower or "寵" in btn_lower)
                        else f"tab-{idx}"
                    )
                    if safe_name not in shop_tabs_shot:
                        tshot = out_dir / f"desktop-shop-{safe_name}.png"
                        page.screenshot(path=str(tshot))
                        report["shots"].append(str(tshot.name))
                        shop_tabs_shot.append(safe_name)
            report["checks"]["shopTabsCaptured"] = {"ok": True, "tabs": shop_tabs_shot}

            page.click("#btn-close-modal")
            wait_frames(page, 4)

            # Book / badges modal check
            open_drawer(page)
            page.click("#btn-book")
            wait_frames(page, 4)
            report["checks"]["bookModalOpen"] = page.is_visible("#modal-overlay")
            page.click("#btn-close-modal")
            wait_frames(page, 4)

            # Verify multi-account + Google Login + Guest-never-saves behavior
            open_drawer(page)
            page.click("#btn-home")
            wait_frames(page, 4)
            report["checks"]["accountsAndGoogleUI"] = page.evaluate(
                """() => {
                    const gBtn = !!document.getElementById('btn-google-login');
                    const addBtn = !!document.getElementById('btn-add-account');
                    const mgrBtn = !!document.getElementById('btn-manage-accounts');
                    const stored = localStorage.getItem('math_island_3d_accounts_v1');
                    return { ok: gBtn && addBtn && mgrBtn && stored === null, gBtn, addBtn, mgrBtn, storedNull: stored === null };
                }"""
            )
            page.reload(wait_until="domcontentloaded")
            wait_frames(page, 6)
            report["checks"]["guestResetsOnReload"] = page.evaluate(
                """() => {
                    const val = document.getElementById('nickname-input')?.value || '';
                    const stored = localStorage.getItem('math_island_3d_accounts_v1');
                    return { ok: val !== '星光勇者' && stored === null, val, storedNull: stored === null };
                }"""
            )
            page.click("#btn-start")
            wait_frames(page, 6)

            # Capture all 11 stages on desktop via #map-select dropdown (inside drawer)
            for stage in (dom_stages if len(dom_stages) == 11 else STAGES):
                open_drawer(page)
                page.select_option("#map-select", stage)
                wait_frames(page, 12)
                shot = out_dir / f"desktop-stage-{stage}.png"
                page.screenshot(path=str(shot))
                report["shots"].append(str(shot.name))
                report["checks"][f"stage_{stage}_canvas"] = canvas_non_blank(shot)
                lbl_info = check_label_overlaps(page)
                report["checks"][f"stage_{stage}_labels"] = lbl_info
                if lbl_info["overlapCount"] > 0 or lbl_info["questOverlapCount"] > 0:
                    report["warnings"].append(
                        f"desktop:{stage} overlaps={lbl_info['overlapCount']} questOverlaps={lbl_info['questOverlapCount']}"
                    )
                if stage == "frost":
                    report["checks"]["frostDesktopSaturation"] = check_bright_saturation(shot, 0.45)
                if stage == "carnival":
                    report["checks"]["carnivalZeroPopup"] = page.evaluate(
                        """() => {
                            const dlg = document.getElementById('dialogue-box');
                            const cmb = document.getElementById('combat-panel');
                            const dlgOpen = dlg ? dlg.classList.contains('show') || getComputedStyle(dlg).display !== 'none' : false;
                            const cmbOpen = cmb ? cmb.classList.contains('active') : false;
                            const qText = (document.getElementById('quest-desc')?.textContent || '').trim();
                            return { ok: !dlgOpen && !cmbOpen && qText.includes('0/2'), dlgOpen, cmbOpen, qText };
                        }"""
                    )

            ctx.close()

            # Mobile portrait pass (390x844) across ALL 11 stages
            mctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
            mpage = mctx.new_page()
            mpage.on("console", lambda m: report["consoleErrors"].append(f"[mobile] {m.text}") if m.type == "error" else None)
            mpage.on("pageerror", lambda e: report["pageErrors"].append(f"[mobile] {e}"))

            # Capture mobile title modal first
            mpage.goto(base_url, wait_until="domcontentloaded")
            wait_frames(mpage, 8)
            mshot_title = out_dir / "mobile-title.png"
            mpage.screenshot(path=str(mshot_title))
            report["shots"].append(str(mshot_title.name))
            report["checks"]["mobileTitleCanvas"] = canvas_non_blank(mshot_title)
            report["checks"]["mobileTitleOverflow"] = check_modal_overflow(mpage, "mobile-title")
            mpage.click("#btn-start")
            wait_frames(mpage, 8)

            for stage in STAGES:
                open_drawer(mpage)
                mpage.select_option("#map-select", stage)
                wait_frames(mpage, 12)
                shot = out_dir / f"mobile-stage-{stage}.png"
                mpage.screenshot(path=str(shot))
                report["shots"].append(str(shot.name))
                report["checks"][f"mobile_{stage}_canvas"] = canvas_non_blank(shot)
                report["checks"][f"mobile_{stage}_gutter"] = check_right_gutter(shot)
                report["checks"][f"mobile_{stage}_bounds"] = check_canvas_and_hud_bounds(mpage)
                report["checks"][f"mobile_{stage}_layout"] = check_touch_layout(mpage, check_dialogue=True)
                if stage == "frost":
                    report["checks"]["frostMobileSaturation"] = check_bright_saturation(shot, 0.45)

            mctx.close()

            # Landscape mobile pass (844x390)
            lctx = browser.new_context(viewport={"width": 844, "height": 390}, is_mobile=True, has_touch=True)
            lpage = lctx.new_page()
            lpage.on("console", lambda m: report["consoleErrors"].append(f"[landscape] {m.text}") if m.type == "error" else None)
            lpage.on("pageerror", lambda e: report["pageErrors"].append(f"[landscape] {e}"))

            lpage.goto(base_url, wait_until="domcontentloaded")
            wait_frames(lpage, 8)
            lpage.click("#btn-start")
            wait_frames(lpage, 8)
            open_drawer(lpage)
            lpage.select_option("#map-select", "harbor")
            wait_frames(lpage, 12)
            lshot = out_dir / "landscape-harbor.png"
            lpage.screenshot(path=str(lshot))
            report["shots"].append(str(lshot.name))
            report["checks"]["landscapeHarborCanvas"] = canvas_non_blank(lshot)
            report["checks"]["landscapeHarborBounds"] = check_canvas_and_hud_bounds(lpage)
            report["checks"]["landscapeHarborLayout"] = check_touch_layout(lpage, check_dialogue=True)

            lctx.close()
            browser.close()
    finally:
        httpd.shutdown()

    passed = (
        len(report["consoleErrors"]) == 0
        and len(report["pageErrors"]) == 0
        and all(
            (v.get("ok", True) if isinstance(v, dict) else bool(v))
            for v in report["checks"].values()
        )
    )
    report["passed"] = passed
    (out_dir / "report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))
    return 0 if passed else 1


def main():
    parser = argparse.ArgumentParser(description="Verify Math Island 3D in headless Chromium.")
    parser.add_argument("--out", default="verify-out", help="Output directory for screenshots and report.json")
    parser.add_argument("--root", default=".", help="Directory containing index.html")
    args = parser.parse_args()
    raise SystemExit(run_verify(Path(args.out).resolve(), Path(args.root).resolve()))


if __name__ == "__main__":
    main()
