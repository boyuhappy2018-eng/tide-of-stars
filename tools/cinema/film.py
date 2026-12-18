"""macOS offline film master. Run from project root after building render."""
import argparse, os, subprocess, sys
from pathlib import Path
import imageio_ffmpeg
import lettering
def call(cmd):
    subprocess.run(cmd,check=True)
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--score',default='build/score.wav',type=Path)
    parser.add_argument('--out',type=Path)
    parser.add_argument('--draft',action='store_true')
    parser.add_argument('--game',action='store_true')
    args=parser.parse_args()
    Path('build').mkdir(exist_ok=True)
    if args.out is None:
        args.out=Path('film/Flight.mp4' if args.game else 'film/Tide-of-Stars.mp4')
    args.out.parent.mkdir(exist_ok=True)
    if not args.score.exists():
        call([sys.executable,'tools/cinema/score.py',str(args.score)])
    Path('build/lettering.raw').write_bytes(lettering.lettering().transpose(lettering.Image.Transpose.FLIP_TOP_BOTTOM).tobytes())
    ff=imageio_ffmpeg.get_ffmpeg_exe()
    w,h=(1440,600) if args.draft else (4800,2000)
    target='1440:600' if args.draft else '3840:1600'
    env={**os.environ,'TIDE_CINEMA':'1'}
    if args.game:
        call(['node','tools/cinema/replay.cjs'])
        env['TIDE_GAME']='1'
        Path('build/captions.raw').write_bytes(lettering.captions().tobytes())
        w,h=(1280,720) if args.draft else (3840,2160)
        target=f'{w}:{h}'
    render=subprocess.Popen(['build/render',str(w),str(h),'0','672'],stdout=subprocess.PIPE,env=env)
    command=[ff,'-y','-loglevel','warning','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r','24','-i','pipe:0',
        '-i',str(args.score),'-vf',f'vflip,scale={target}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-c:v','libx264','-preset','fast','-crf','15.5','-maxrate','23500k','-bufsize','23500k','-g','48','-threads','10',
        '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k',
        '-movflags','+faststart','-metadata','title=星潮  /  TIDE OF STARS',str(args.out)]
    try:
        subprocess.run(command,stdin=render.stdout,check=True)
    finally:
        render.stdout.close()
        if render.wait():raise RuntimeError('GPU render failed')
if __name__=='__main__':main()
