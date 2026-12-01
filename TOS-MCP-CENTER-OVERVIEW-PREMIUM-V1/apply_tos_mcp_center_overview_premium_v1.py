#!/usr/bin/env python3
"""Deploy the approved MCP Center Overview content bundle only.

This patch intentionally does not edit Sidebar.jsx, sidebar styles, backend files,
database records, API contracts, or running services.
"""
from pathlib import Path
import hashlib
import os
import subprocess
import tempfile

BUILD = Path("/opt/apps/tamiyouz-front/build").resolve()
ASSETS = BUILD / "assets"
PUBLIC_ASSETS = Path("/var/www/TOS/frontend/public/assets")
PAYLOAD = Path(__file__).resolve().parent / "payload"

def atomic_write(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        current = path.read_bytes()
        if current == data:
            return
        raise RuntimeError(f"Refusing to overwrite a different existing target: {path}")
    fd, tmp = tempfile.mkstemp(prefix=".mcp-overview-v1-", dir=path.parent)
    try:
        os.fchmod(fd, 0o644)
        with os.fdopen(fd, "wb") as handle:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(tmp, path)
    except Exception:
        try:
            os.unlink(tmp)
        except FileNotFoundError:
            pass
        raise

def replace_exact(text: str, old: str, new: str, minimum: int = 1) -> str:
    count = text.count(old)
    if count < minimum:
        raise RuntimeError(f"Expected at least {minimum} occurrence(s), found {count}: {old}")
    return text.replace(old, new)

def derive(old_path: Path, new_path: Path, replacements) -> bytes:
    text = old_path.read_text(encoding="utf-8")
    for old, new, minimum in replacements:
        text = replace_exact(text, old, new, minimum)
    return text.encode("utf-8")

def install_payload(name: str) -> bytes:
    data = (PAYLOAD / name).read_bytes()
    atomic_write(PUBLIC_ASSETS / name, data)
    atomic_write(ASSETS / name, data)
    return data

def install_derived(path: Path, data: bytes) -> None:
    atomic_write(path, data)

def check_js(data: bytes, label: str) -> None:
    subprocess.run(
        ["node", "--check", "--input-type=module"],
        input=data.decode("utf-8"),
        text=True,
        check=True,
    )
    print("syntax OK:", label)

def main() -> None:
    if not ASSETS.is_dir() or not PUBLIC_ASSETS.is_dir():
        raise RuntimeError("Expected TOS frontend asset directories were not found.")

    for name in (
        "tos-mcp-ui-native-ar-v4.js",
        "tos-mcp-ui-native-en-v4.js",
        "tos-mcp-ui-native-overview-v4.css",
    ):
        data = install_payload(name)
        if name.endswith(".js"):
            check_js(data, name)

    settings_variants = {
        "SettingsPage-Dg-pXhiC-mcp-settings-v1-native-i18n-v8-overview-v1.js":
            "SettingsPage-Dg-pXhiC-mcp-settings-v1-native-i18n-v9-overview-v2.js",
        "SettingsPage-B4ZqtEdL-mcp-settings-v1-native-i18n-v8-overview-v1.js":
            "SettingsPage-B4ZqtEdL-mcp-settings-v1-native-i18n-v9-overview-v2.js",
    }
    for old_name, new_name in settings_variants.items():
        data = derive(
            ASSETS / old_name,
            ASSETS / new_name,
            [
                ("/assets/tos-mcp-ui-native-en-v3.js", "/assets/tos-mcp-ui-native-en-v4.js", 1),
                ("/assets/tos-mcp-ui-native-ar-v3.js", "/assets/tos-mcp-ui-native-ar-v4.js", 1),
            ],
        )
        install_derived(ASSETS / new_name, data)
        check_js(data, new_name)

    app_variants = {
        "App-docs-phase11-20261129-main-v3-fixed6-mcp-settings-v1-mcp-overview-v10.js": (
            "App-docs-phase11-20261129-main-v3-fixed6-mcp-settings-v1-mcp-overview-v11.js",
            settings_variants["SettingsPage-Dg-pXhiC-mcp-settings-v1-native-i18n-v8-overview-v1.js"],
            settings_variants["SettingsPage-Dg-pXhiC-mcp-settings-v1-native-i18n-v8-overview-v1.js"].replace(
                "native-i18n-v8-overview-v1", "native-i18n-v9-overview-v2"
            ),
        ),
        "App-docs-phase11-20261129-base-v3-fixed6-mcp-settings-v1-mcp-overview-v10.js": (
            "App-docs-phase11-20261129-base-v3-fixed6-mcp-settings-v1-mcp-overview-v11.js",
            settings_variants["SettingsPage-B4ZqtEdL-mcp-settings-v1-native-i18n-v8-overview-v1.js"],
            settings_variants["SettingsPage-B4ZqtEdL-mcp-settings-v1-native-i18n-v8-overview-v1.js"].replace(
                "native-i18n-v8-overview-v1", "native-i18n-v9-overview-v2"
            ),
        ),
        "App-tsm-sidebar-v15-mcp-settings-v1-mcp-overview-v10.js": (
            "App-tsm-sidebar-v15-mcp-settings-v1-mcp-overview-v11.js",
            settings_variants["SettingsPage-Dg-pXhiC-mcp-settings-v1-native-i18n-v8-overview-v1.js"],
            settings_variants["SettingsPage-Dg-pXhiC-mcp-settings-v1-native-i18n-v8-overview-v1.js"].replace(
                "native-i18n-v8-overview-v1", "native-i18n-v9-overview-v2"
            ),
        ),
    }
    for old_name, (new_name, old_settings, new_settings) in app_variants.items():
        data = derive(
            ASSETS / old_name,
            ASSETS / new_name,
            [(old_settings, new_settings, 2)],
        )
        install_derived(ASSETS / new_name, data)
        check_js(data, new_name)

    html_variants = (
        ("index.html", "App-docs-phase11-20261129-main-v3-fixed6-mcp-settings-v1-mcp-overview-v10.js",
         "App-docs-phase11-20261129-main-v3-fixed6-mcp-settings-v1-mcp-overview-v11.js"),
        ("settings/index.html", "App-docs-phase11-20261129-base-v3-fixed6-mcp-settings-v1-mcp-overview-v10.js",
         "App-docs-phase11-20261129-base-v3-fixed6-mcp-settings-v1-mcp-overview-v11.js"),
        ("social-media/index.html", "App-tsm-sidebar-v15-mcp-settings-v1-mcp-overview-v10.js",
         "App-tsm-sidebar-v15-mcp-settings-v1-mcp-overview-v11.js"),
        ("media-buyer/index.html", "App-docs-phase11-20261129-base-v3-fixed6-mcp-settings-v1-mcp-overview-v10.js",
         "App-docs-phase11-20261129-base-v3-fixed6-mcp-settings-v1-mcp-overview-v11.js"),
    )
    for relative, old_app, new_app in html_variants:
        path = BUILD / relative
        text = path.read_text(encoding="utf-8")
        if old_app in text:
            text = text.replace(old_app, new_app)
        elif new_app not in text:
            raise RuntimeError(f"Expected app import reference not found in {path}")
        atomic_write(path, text.encode("utf-8"))

    print("MCP Center Overview payload installed.")
    print("Sidebar source/styles untouched; backend/database untouched; no restart.")
    for name in ("tos-mcp-ui-native-ar-v4.js", "tos-mcp-ui-native-en-v4.js", "tos-mcp-ui-native-overview-v4.css"):
        data = (ASSETS / name).read_bytes()
        print(hashlib.sha256(data).hexdigest(), name)

if __name__ == "__main__":
    main()
