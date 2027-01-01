# The pages with a video and every video file, from the built pages (site/).
import re,glob,json,os
os.chdir('site'); pages=[];files=set()
for f in sorted(glob.glob('**/*.html',recursive=True)):
  if f in('admin.html','trends.html','sales.html'): continue
  t=open(f).read(); t2=re.sub(r'<dialog class="reel".*?</dialog>','',t,flags=re.S)
  for m in re.findall(r'''media/([a-z0-9-]+\.mp4)''',t): files.add('https://www.cerevik.com/media/'+m)
  for m in re.findall(r'https://www\.alvinjampazar\.com/[^"\s]+\.mp4',t): files.add(m)
  for m in re.findall(r'assets/img/screens/\w+\.mp4',t): files.add('https://www.cerevik.com/'+m)
  for m in re.findall(r'data-private-film="([^"]+)"',t): files.add('https://www.cerevik.com/api/films/watch/'+m)
  if re.search(r'\.mp4|data-private-film|data-ai-project|data-film|<video|data-insta|data-reel-open',t2): pages.append(f[:-5].replace('index',''))
for n in os.listdir('assets/film-clips'): files.add('https://www.cerevik.com/media/'+n)
json.dump({'pages':pages,'files':sorted(files)},open('../film-check/plan.json','w'),indent=0); print(len(pages),len(files))
