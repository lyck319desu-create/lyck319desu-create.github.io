#!/usr/bin/env python3
"""ダウンロードを5つのフォルダに分ける。移すだけで、消す命令は1つも持たない。
  python3 downloads_tidy.py             一覧だけ（何も動かさない）
  python3 downloads_tidy.py --run       移す
  python3 downloads_tidy.py --undo 記録.tsv   元に戻す
  試し用: --root <フォルダ>（中に .tidy_test という空ファイルがある所だけ）
"""
import sys, os, re, time, argparse, subprocess, unicodedata, fcntl
from pathlib import Path
from datetime import datetime
F = ['1_これから投稿', '2_動画の素材と画像', '3_書類', '4_個人の動画', '5_その他']
CH = [('地図の理由', r'地図|chizu|(?<![a-z0-9])l[678]\d(?!\d)'), ('すけマッチョ', r'すけ|suke|(?<![a-z0-9])vs\d\d'),
      ('宇宙から地理', r'宇宙|uchuu|ゴビ|トリスタン'), ('もしもメモリ', r'もしも|moshimo|シンギュラリティ|浜松'),
      ('世界の地図', r'世界の地図'), ('筋トレ美学', r'筋トレ美学|bigaku'), ('WGM', r'(?<![a-z])wgm')]
VID = {'.mp4', '.mov', '.m4v', '.mkv', '.avi', '.webm'}
IMG = {'.jpg', '.jpeg', '.png', '.webp', '.gif', '.heic', '.psd', '.svg', '.tif', '.tiff'}
AUD = {'.mp3', '.wav', '.m4a', '.aac', '.aif', '.aiff', '.flac'}
DOC = {'.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.csv', '.tsv', '.txt', '.md', '.rtf', '.pages', '.numbers', '.key', '.html'}
BUSY = {'.crdownload', '.download', '.part', '.partial', '.tmp', '.opdownload', '.aria2'}
AGE = 24 * 3600
nf = lambda s: unicodedata.normalize('NFC', s)

def die(m):
    print('止めました：' + m); sys.exit(2)

def check_root(arg):
    home = Path.home()
    if arg is None:
        r = home / 'Downloads'
    else:
        if not arg.strip(): die('場所の名前が空')
        r = Path(arg)
        if not r.is_absolute(): die('道のりが / から始まっていない')
        if not (r / '.tidy_test').is_file(): die('試し用の印（.tidy_test）が無い')
    if r.is_symlink() or not r.is_dir(): die(f'フォルダではない: {r}')
    r = r.resolve()
    if r == Path('/') or r == home.resolve() or home.resolve().is_relative_to(r): die('ホーム、またはその上')
    if arg is None and r != home.resolve() / 'Downloads': die('ダウンロードの外')
    return r

def newest(p):
    def t(q):
        s = q.lstat(); return max(s.st_mtime, s.st_ctime, getattr(s, 'st_birthtime', 0))
    m = t(p); n = 0
    if p.is_dir():
        for d, ds, fs in os.walk(p):
            for x in ds + fs:
                m = max(m, t(Path(d) / x)); n += 1
                if n > 200000: return time.time()      # 大きすぎる物は触らない
    return m

def partial(p):
    if p.suffix.lower() in BUSY: return True
    return p.is_dir() and any(Path(x).suffix.lower() in BUSY for _, ds, fs in os.walk(p) for x in ds + fs)

def in_use(p):
    try:
        r = subprocess.run(['/usr/sbin/lsof' if os.path.exists('/usr/sbin/lsof') else 'lsof', '-t'] + (['+D', str(p)] if p.is_dir() else ['--', str(p)]),
                           capture_output=True, text=True, timeout=60)
        if r.stdout.strip(): return True
        return bool(r.returncode not in (0, 1))
    except Exception:
        return True                                     # 確かめられない時は動かさない

def dest(p):
    n = nf(p.name).lower(); e = p.suffix.lower(); ch = next((c for c, r in CH if re.search(r, n)), None)
    if p.is_dir(): return [F[1], ch] if ch else [F[4]]
    if e in VID or e == '.srt':
        return [F[1], ch] if ch else ([F[3]] if e in VID else [F[4]])   # 1_これから投稿 は人が作るリンクだけ
    if e in IMG or e in AUD: return [F[1], ch or 'その他']
    if e in DOC: return [F[1], ch] if ch else [F[2]]
    return [F[4]]

def free_name(d, name):
    q = d / name; i = 2; s = Path(name)
    while os.path.lexists(q):
        q = d / f'{s.stem} ({i}){s.suffix}'; i += 1
    return q

def move(root, a, b):
    """root の中だけ・同じディスクの中だけ・上書きしない"""
    for x in (a, b):
        if not x.parent.resolve().is_relative_to(root): raise RuntimeError(f'外に出る: {x}')
    if os.path.lexists(b): raise RuntimeError(f'同じ名前がある: {b}')
    if a.lstat().st_dev != b.parent.stat().st_dev: raise RuntimeError('別のディスク')
    os.rename(a, b)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--run', action='store_true'); ap.add_argument('--undo'); ap.add_argument('--root'); ap.add_argument('--log')
    o = ap.parse_args(); root = check_root(o.root)
    logd = Path(o.log) if o.log else (root.parent / 'log' if o.root else Path.home() / 'claude-credit-team/state/ダウンロード片づけ')
    logd.mkdir(parents=True, exist_ok=True)
    lk = open(logd / '.lock', 'w')
    try: fcntl.flock(lk, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError: die('もう動いている')
    if o.undo:
        n = 0
        for l in reversed(Path(o.undo).read_text('utf-8').splitlines()):
            c = l.split('\t')
            if len(c) != 3 or c[0] != '移した': continue
            a, b = Path(c[2]), Path(c[1])
            try:
                if not os.path.lexists(a): print('もう無い:', a); continue
                move(root, a, b); n += 1; print('戻した:', b)
            except Exception as x: print('戻せない:', b, x)
        print(f'{n}個 戻した'); return
    plan, skip = [], []
    for p in sorted(root.iterdir()):
        n = nf(p.name)
        if n in F or n.startswith('.') or '\t' in n or '\n' in n: continue
        if p.is_symlink(): skip.append((p, 'リンク')); continue
        try:
            why = 'ダウンロード中' if partial(p) else '24時間以内' if time.time() - newest(p) < AGE else '使用中' if in_use(p) else None
        except OSError as x: why = f'読めない {x.errno}'
        if why: skip.append((p, why)); continue
        plan.append((p, dest(p)))
    if len(plan) > 200: die(f'移す物が多すぎる（{len(plan)}個）')
    log = logd / (datetime.now().strftime('%Y-%m-%d_%H%M%S') + ('' if o.run else '_一覧だけ') + '.tsv'); bad = 0
    with open(log, 'x', encoding='utf-8') as f:
        for p, d in plan:
            t = root.joinpath(*d)
            if any(q.is_symlink() for q in [root / d[0], t]): bad += 1; print('行き先がリンク:', t); continue
            if o.run: t.mkdir(parents=True, exist_ok=True)
            q = free_name(t, p.name)
            try:
                if o.run: move(root, p, q)
                f.write(f"{'移した' if o.run else '移す予定'}\t{p}\t{q}\n"); f.flush()
                print('移した' if o.run else '移す予定', p.name, '→', '/'.join(d + [q.name]))
            except Exception as x: bad += 1; f.write(f'失敗\t{p}\t{x}\n'); print('失敗', p.name, x)
        for p, w in skip: f.write(f'そのまま（{w}）\t{p}\t\n'); print(f'そのまま（{w}）', p.name)
    print(f'{len(plan)-bad}個 {"移した" if o.run else "移す予定"}・そのまま {len(skip)}個・失敗 {bad}個  記録: {log}')
    sys.exit(1 if bad else 0)
main()
