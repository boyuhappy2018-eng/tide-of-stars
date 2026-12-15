"""Create a single file with everything needed for offline playback."""
import base64, gzip, json, subprocess, sys, os
from pathlib import Path
def encode(p):
    return base64.b64encode(gzip.compress(p.read_bytes(),6,mtime=0)).decode()
def build():
    score=Path(sys.argv[1] if len(sys.argv)>1 else 'build/score.wav')
    out=Path('build/score.m4a')
    out.parent.mkdir(exist_ok=True)
    if score.exists():
        import imageio_ffmpeg
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-i',str(score),'-c:a','aac','-b:a','192k',str(out)],check=True)
    keys=[Path('sculpture.bin'),Path('cameras.bin'),out]+sorted(p for p in Path('shaders').iterdir() if p.suffix in ('.glsl','.frag','.vert'))
    encoded={p.as_posix():encode(p) for p in keys}
    page=Path('studio/theatre.html').read_text().replace('/*__RENDERER__*/',Path('studio/player.js').read_text()+'\n'+Path('studio/ambient.js').read_text()+'\n'+Path('studio/flight.js').read_text()).replace('/*__BUNDLE__*/',json.dumps(encoded,separators=(',',':')))
    for placeholder, source in [
        ('/*__GAME_CSS__*/','game.css'),('<!--__CONTROLS__-->','controls.html'),
        ('/*__HELM__*/','helm.js')]:
        page=page.replace(placeholder,Path('studio',source).read_text())
    Path('index.html').write_text(page)
    print('Offline player:',len(page),'bytes')
if __name__=='__main__':build()
