"""Compare two screenshot sets pixel by pixel.

    python3 migration/compare.py migration/baseline/before migration/baseline/after-button

Decodes each PNG through sips (no third-party library), counts differing
subpixels and the largest deviation in any one of them. The harness's own noise
floor is about 500 pixels a screen on five of the twenty-five - text
rasterisation varies run to run - so a count below that says nothing. Shoot the
same code twice if a result needs a control.
"""
import subprocess, sys, os, tempfile

def decode(path, out):
    subprocess.run(['sips', '-s', 'format', 'tiff', '-s', 'formatOptions', 'none',
                    path, '--out', out], capture_output=True, check=True)
    return open(out, 'rb').read()

def main(a_dir, b_dir):
    tmp = tempfile.mkdtemp()
    ta, tb = os.path.join(tmp, 'a.tiff'), os.path.join(tmp, 'b.tiff')
    print(f"{'screen':34} {'differing':>11} {'max dev':>8}")
    same = changed = 0
    for n in sorted(os.listdir(a_dir)):
        if not n.endswith('.png'):
            continue
        pb = os.path.join(b_dir, n)
        if not os.path.exists(pb):
            print(f"{n:34} {'no pair':>11}")
            continue
        a, b = decode(os.path.join(a_dir, n), ta), decode(pb, tb)
        if a == b:
            same += 1
            print(f"{n:34} {0:>11} {0:>8}")
            continue
        cnt = mx = 0
        CH = 1 << 20
        for i in range(0, len(a), CH):
            ca, cb = a[i:i+CH], b[i:i+CH]
            if ca == cb:
                continue
            for p, q in zip(ca, cb):
                if p != q:
                    cnt += 1
                    d = abs(p - q)
                    if d > mx:
                        mx = d
        changed += 1
        flag = '   <-- look' if cnt > 2000 else ''
        print(f"{n:34} {cnt:>11,} {mx:>8}{flag}")
    print(f"\nidentical {same}, differing {changed}")

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
