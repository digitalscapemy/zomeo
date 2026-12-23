"""Nama channel daripada jenama.json di akar repo (fail PC pengguna). '' = memang tiada jenama."""
import json
from pathlib import Path


def channel(slug='sains-senget'):
    try: v = json.loads((Path(__file__).resolve().parents[6] / 'jenama.json').read_text(encoding='utf8')).get(slug)
    except (OSError, ValueError): v = None
    if not isinstance(v, str): print(f'AMARAN: tiada nama channel untuk "{slug}"; isi jenama.json (SKILL.md bahagian 0)')
    return v if isinstance(v, str) else ''
