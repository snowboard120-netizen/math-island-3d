#!/usr/bin/env python3
"""Automated playtest & desktop/mobile screenshot verifier for Math Island 3D.

Inspired by HKUDS/Game-Anything's `ga verify` and `ga shots` workflow.
Requires Python Playwright (`playwright`) with Chromium or Google Chrome.
"""
import argparse
import functools
import http.server
import json
import os
import socketserver
import threading
import time
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

STAGES = ["sky", "pyramid", "lava", "ocean", "balance"]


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
        # Sample central region of the rendered frame
        box = (w // 4, h // 4, (w * 3) // 4, (h * 3) // 4)
        extrema = rgb.crop(box).getextrema()
        spread = sum(hi - lo for lo, hi in extrema)
        return {"ok": w > 100 and h > 100 and spread > 30, "width": w, "height": h, "colorSpread": spread}


def check_touch_layout(page, check_dialogue: bool = False) -> dict:
    return page.evaluate(
        """(checkDialogue) => {
            const vw = window.innerWidth;
            const joy = document.getElementById('joystick-base')?.getBoundingClientRect();
            const jmp = document.getElementById('btn-jump')?.getBoundingClientRect();
            if (!joy || !jmp) return { ok: false, reason: 'missing touch controls' };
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
            return { ok: joyLeft && jmpRight && noOverlap && dlgClear, joyLeft, jmpRight, noOverlap, dlgClear };
        }""",
        check_dialogue,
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

            # Start game & exercise controls
            page.click("#btn-start")
            wait_frames(page, 10)
            page.keyboard.down("KeyW")
            wait_frames(page, 12)
            page.keyboard.up("KeyW")
            page.keyboard.press("Space")
            wait_frames(page, 8)
            shot = out_dir / "desktop-sky-play.png"
            page.screenshot(path=str(shot))
            report["shots"].append(str(shot.name))
            report["checks"]["desktopSkyCanvas"] = canvas_non_blank(shot)
            report["checks"]["desktopTouchLayout"] = check_touch_layout(page, check_dialogue=False)

            # Language toggle check
            before_lang = page.text_content("#btn-lang")
            page.click("#btn-lang")
            wait_frames(page, 4)
            after_lang = page.text_content("#btn-lang")
            report["checks"]["langToggle"] = {"before": before_lang, "after": after_lang, "ok": before_lang != after_lang}
            page.click("#btn-lang")  # restore zh
            wait_frames(page, 4)

            # Shop modal check
            page.click("#btn-shop")
            wait_frames(page, 4)
            shot = out_dir / "desktop-shop.png"
            page.screenshot(path=str(shot))
            report["shots"].append(str(shot.name))
            report["checks"]["shopModalOpen"] = page.is_visible("#modal-overlay")
            page.click("#btn-close-modal")
            wait_frames(page, 4)

            # Book / badges modal check
            page.click("#btn-book")
            wait_frames(page, 4)
            report["checks"]["bookModalOpen"] = page.is_visible("#modal-overlay")
            page.click("#btn-close-modal")
            wait_frames(page, 4)

            # Capture all 4 stages on desktop
            for stage in STAGES:
                page.evaluate(
                    """(stageId) => {
                        const raw = localStorage.getItem('math_island_3d_v6_save');
                        const data = raw ? JSON.parse(raw) : {};
                        data.worldId = stageId;
                        localStorage.setItem('math_island_3d_v6_save', JSON.stringify(data));
                    }""",
                    stage,
                )
                page.reload(wait_until="domcontentloaded")
                wait_frames(page, 8)
                page.click("#btn-start")
                wait_frames(page, 12)
                shot = out_dir / f"desktop-stage-{stage}.png"
                page.screenshot(path=str(shot))
                report["shots"].append(str(shot.name))
                report["checks"][f"stage_{stage}_canvas"] = canvas_non_blank(shot)

            ctx.close()

            # Mobile pass (390x844)
            mctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
            mpage = mctx.new_page()
            mpage.on("console", lambda m: report["consoleErrors"].append(f"[mobile] {m.text}") if m.type == "error" else None)
            mpage.on("pageerror", lambda e: report["pageErrors"].append(f"[mobile] {e}"))

            for stage in ("sky", "ocean", "balance"):
                mpage.goto(base_url, wait_until="domcontentloaded")
                mpage.evaluate(
                    """(stageId) => {
                        const raw = localStorage.getItem('math_island_3d_v6_save');
                        const data = raw ? JSON.parse(raw) : {};
                        data.worldId = stageId;
                        localStorage.setItem('math_island_3d_v6_save', JSON.stringify(data));
                    }""",
                    stage,
                )
                mpage.reload(wait_until="domcontentloaded")
                wait_frames(mpage, 8)
                mpage.click("#btn-start")
                wait_frames(mpage, 12)
                shot = out_dir / f"mobile-stage-{stage}.png"
                mpage.screenshot(path=str(shot))
                report["shots"].append(str(shot.name))
                report["checks"][f"mobile_{stage}_canvas"] = canvas_non_blank(shot)
                report["checks"][f"mobile_{stage}_layout"] = check_touch_layout(mpage, check_dialogue=True)

            mctx.close()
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
