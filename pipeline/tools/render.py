import sys, json, subprocess, os, time
from playwright.sync_api import sync_playwright
mode = sys.argv[1]
ROOT = '/home/claude/proj9'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 1080, 'height': 1920})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + ROOT + '/web/index.html')
    pg.wait_for_timeout(300)
    T = pg.evaluate('window.TIMING')
    if mode == 'stills':
        os.makedirs(ROOT + '/work/qa/stills', exist_ok=True)
        frames = [int(x) for x in sys.argv[2].split(',')]
        for f in frames:
            i = pg.evaluate(f'renderFrame({f})')
            pg.screenshot(path=f'{ROOT}/work/qa/stills/f{f:05d}.jpg', type='jpeg', quality=85)
        print('ok', len(frames), errs[:3])
    else:
        # full: render frames [a,b) into one mp4
        a, bnd, out = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
        tmp = out.replace('.mp4', '.part.mp4')
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
                               '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', tmp], stdin=subprocess.PIPE)
        t0 = time.time()
        for f in range(a, bnd):
            pg.evaluate(f'renderFrame({f})')
            ff.stdin.write(pg.screenshot(type='jpeg', quality=92))
        ff.stdin.close(); rc = ff.wait()
        if rc == 0: os.replace(tmp, out)
        print('done', a, bnd, rc, round(time.time() - t0, 1), errs[:3])
    b.close()
