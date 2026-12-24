"""Shared browser/HTML helper for Ebook Studio AI Pro V2.1 tests."""
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def find_browser():
    env_path = os.environ.get('BROWSER_PATH')
    if env_path and Path(env_path).exists():
        return env_path
    for name in ('chromium', 'chromium-browser', 'google-chrome', 'msedge'):
        found = shutil.which(name)
        if found:
            return found
    return None


def launch_browser(playwright, headless=True):
    exe = find_browser()
    kwargs = {'headless': headless, 'args': ['--no-sandbox', '--disable-dev-shm-usage']}
    if exe:
        kwargs['executable_path'] = exe
    return playwright.chromium.launch(**kwargs)


def standalone_html():
    out = ROOT.parent / 'Ebook_Studio_AI_Pro_V2.html'
    if not out.exists():
        subprocess.run([sys.executable, str(ROOT / 'build.py')], check=True)
    return out.read_text(encoding='utf-8')
