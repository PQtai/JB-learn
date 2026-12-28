from __future__ import annotations

import colorsys
import re
from datetime import datetime
from typing import Any

from django.utils import timezone
from django.utils.translation import gettext as _

DEFAULT_PRIMARY_COLOR = "#0369A1"
DEFAULT_BACKGROUND_COLOR = "#F8FAFC"

SEASON_THEME_CHOICES: list[tuple[str, str]] = [
    ("default", "Mặc định"),
    ("spring", "Mùa xuân"),
    ("summer", "Mùa hạ"),
    ("autumn", "Mùa thu"),
    ("winter", "Mùa đông"),
]
VALID_SEASON_THEMES: set[str] = {code for code, _label in SEASON_THEME_CHOICES}
SEASONAL_ART_KEYS: set[str] = {"spring", "summer", "autumn", "winter"}

HEX_COLOR_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")

# Safe light/soft-paper background bounds & WCAG 2.1 AA contrast threshold.
MIN_BG_LUMINANCE = 0.72
MAX_BG_SATURATION = 0.35
MIN_PRIMARY_CONTRAST = 4.5


def resolve_effective_season(
    season_theme: str,
    auto_season_enabled: bool,
    dt: datetime | None = None,
) -> str:
    """Resolve the active seasonal art key from manual selection or current month."""
    if auto_season_enabled:
        target_dt = dt if dt is not None else timezone.localtime()
        month = target_dt.month
        if 3 <= month <= 5:
            return "spring"
        if 6 <= month <= 8:
            return "summer"
        if 9 <= month <= 11:
            return "autumn"
        return "winter"

    cleaned = str(season_theme or "").strip().lower()
    if cleaned in SEASONAL_ART_KEYS:
        return cleaned
    return "spring"


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    """Convert a 6-digit hex color string (#RRGGBB) to an (R, G, B) tuple in 0..255."""
    cleaned = str(hex_color or "").strip()
    if not HEX_COLOR_RE.match(cleaned):
        raise ValueError(f"Invalid hex color: {hex_color!r}")
    return int(cleaned[1:3], 16), int(cleaned[3:5], 16), int(cleaned[5:7], 16)


def _srgb_to_linear(channel: int) -> float:
    s = channel / 255.0
    return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4


def relative_luminance(hex_color: str) -> float:
    """Compute WCAG 2.1 relative luminance in [0.0, 1.0]."""
    r, g, b = hex_to_rgb(hex_color)
    return (
        0.2126 * _srgb_to_linear(r)
        + 0.7152 * _srgb_to_linear(g)
        + 0.0722 * _srgb_to_linear(b)
    )


def get_contrast_ratio(hex_a: str, hex_b: str) -> float:
    """Compute WCAG 2.1 contrast ratio between two hex colors in [1.0, 21.0]."""
    lum_a = relative_luminance(hex_a)
    lum_b = relative_luminance(hex_b)
    lighter = max(lum_a, lum_b)
    darker = min(lum_a, lum_b)
    return (lighter + 0.05) / (darker + 0.05)


def hsl_saturation(hex_color: str) -> float:
    """Compute HSL saturation in [0.0, 1.0] for a hex color."""
    r, g, b = (c / 255.0 for c in hex_to_rgb(hex_color))
    _h, _l, s = colorsys.rgb_to_hls(r, g, b)
    return s


def hsv_saturation(hex_color: str) -> float:
    """Compute HSV saturation in [0.0, 1.0] (stable for near-white soft tints)."""
    r, g, b = (c / 255.0 for c in hex_to_rgb(hex_color))
    _h, s, _v = colorsys.rgb_to_hsv(r, g, b)
    return s


def validate_theme_colors(
    primary_color: Any,
    background_color: Any,
) -> list[dict[str, str]]:
    """Validate primary/background hex format, safe light surface range, and WCAG AA contrast."""
    errors: list[dict[str, str]] = []
    primary = str(primary_color or "").strip().upper()
    background = str(background_color or "").strip().upper()

    primary_valid = bool(HEX_COLOR_RE.match(primary))
    bg_valid = bool(HEX_COLOR_RE.match(background))

    if not primary_valid:
        errors.append(
            {
                "field": "primary_color",
                "message": str(
                    _("Mã màu chủ đạo phải theo định dạng hex 6 ký tự (ví dụ #0369A1).")
                ),
            }
        )
    if not bg_valid:
        errors.append(
            {
                "field": "background_color",
                "message": str(
                    _("Mã màu nền phải theo định dạng hex 6 ký tự (ví dụ #F8FAFC).")
                ),
            }
        )

    if not (primary_valid and bg_valid):
        return errors

    bg_lum = relative_luminance(background)
    # Use HSV saturation so near-white paper tints like #F8FAFC pass while neon yellows fail.
    bg_sat = hsv_saturation(background)
    if bg_lum < MIN_BG_LUMINANCE:
        errors.append(
            {
                "field": "background_color",
                "message": str(
                    _(
                        "Màu nền quá tối. Vui lòng chọn tông sáng hoặc giấy nhạt (độ sáng tối thiểu %(min)s)."
                    )
                    % {"min": f"{MIN_BG_LUMINANCE:.2f}"}
                ),
            }
        )
    elif bg_sat > MAX_BG_SATURATION:
        errors.append(
            {
                "field": "background_color",
                "message": str(
                    _(
                        "Màu nền quá rực. Vui lòng chọn tông dịu mắt hơn (độ bão hòa tối đa %(max)s%%)."
                    )
                    % {"max": int(MAX_BG_SATURATION * 100)}
                ),
            }
        )

    bg_contrast = get_contrast_ratio(primary, background)
    if bg_contrast < MIN_PRIMARY_CONTRAST:
        errors.append(
            {
                "field": "primary_color",
                "message": str(
                    _(
                        "Độ tương phản giữa màu chủ đạo và màu nền quá thấp (%(ratio)s:1, cần tối thiểu %(min)s:1)."
                    )
                    % {
                        "ratio": f"{bg_contrast:.2f}",
                        "min": f"{MIN_PRIMARY_CONTRAST:.1f}",
                    }
                ),
            }
        )

    white_contrast = get_contrast_ratio(primary, "#FFFFFF")
    if white_contrast < MIN_PRIMARY_CONTRAST:
        errors.append(
            {
                "field": "primary_color",
                "message": str(
                    _(
                        "Độ tương phản giữa màu chủ đạo và nền trắng #FFFFFF quá thấp (%(ratio)s:1, cần tối thiểu %(min)s:1)."
                    )
                    % {
                        "ratio": f"{white_contrast:.2f}",
                        "min": f"{MIN_PRIMARY_CONTRAST:.1f}",
                    }
                ),
            }
        )

    return errors
