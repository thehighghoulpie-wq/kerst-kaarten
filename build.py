# Plakt alles uit src/ in een enkel bestand: index.html. Iets aanpassen? Doe het in src/ en draai: python build.py
import pathlib,re
d=pathlib.Path(__file__).parent
h=(d/'src/index.html').read_text(encoding='utf-8')
h=re.sub(r'<script src="([\w.]+)"></script>',lambda m:'<script>'+(d/'src'/m[1]).read_text(encoding='utf-8').replace('</script','<\\/script')+'</script>',h)
assert '<script src' not in h
(d/'index.html').write_text(h,encoding='utf-8',newline='\n');print(len(h)//1024,'KB')
