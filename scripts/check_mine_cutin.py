"""새싹 광산 · 재능 컷인 검수 — 2026-12-17 풀스크린 컷인 · 원탭 타이밍 바 개편 뒤로는
`scripts/check_mine_awaken_cutin.py` 가 이 검수를 함께 맡습니다(각성 · 컷인 · 타이밍 바 · 랭킹).

usage: python3 scripts/check_mine_cutin.py [--live]
       그대로 check_mine_awaken_cutin.py 를 실행합니다.
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
TARGET = os.path.join(HERE, 'check_mine_awaken_cutin.py')
sys.exit(subprocess.call([sys.executable, TARGET] + sys.argv[1:]))
