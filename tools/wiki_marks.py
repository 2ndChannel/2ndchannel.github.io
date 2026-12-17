import json, re, urllib.request, urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'wiki' / 'marks' / 'auto.json'
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
T = r'[(\[]?(\d{1,2}(?::\d{2}){1,2})(?![\d:])[)\]]?'
START = re.compile(r'^\s*(?:[-•*▪►▶>]\s*)?(?:\d{1,2}[.)]\s+)?' + T + r'[\s:.\-–—|]*(.*)$')
END = re.compile(r'^(.*?)[\s:.\-–—|]*' + T + r'\s*$')

def load(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))

def get(url, data=None, headers=None, enc='utf-8'):
    h = {'User-Agent': UA, 'Accept-Language': 'ru,en;q=0.8'}
    h.update(headers or {})
    with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=h), timeout=20) as r:
        return r.read().decode(r.headers.get_content_charset() or enc, 'replace')

def marks(text):
    out = []
    for line in str(text or '').splitlines():
        m = START.match(line)
        if m:
            tm, name = m.group(1), m.group(2)
        else:
            m = END.match(line)
            if not m:
                continue
            name, tm = m.group(1), m.group(2)
        out.append(tm + ' ' + name.strip())
    return out

def best(texts):
    return max(texts, key=lambda x: len(marks(x)), default='')

def json_descs(html):
    out = []
    for s in re.findall(r'"(?:short)?[Dd]escription"\s*:\s*"((?:[^"\\]|\\.)*)"', html):
        try:
            out.append(json.loads('"' + s + '"').replace('<br>', '\n'))
        except ValueError:
            pass
    return out

def youtube(vid):
    d = json_descs(get('https://www.youtube.com/watch?v=' + vid + '&hl=en'))
    return d[0] if d else ''

def vk(oid, vid):
    body = urllib.parse.urlencode({'act': 'show', 'al': 1, 'video': oid + '_' + vid}).encode()
    return best(json_descs(get('https://vk.com/al_video.php?act=show', body, {'X-Requested-With': 'XMLHttpRequest'}, 'cp1251')))

def strings(o, key=''):
    if isinstance(o, dict):
        for k, v in o.items():
            yield from strings(v, k)
    elif isinstance(o, list):
        for v in o:
            yield from strings(v, key)
    elif isinstance(o, str) and re.search('descr|about|annotation', key, re.I):
        yield o

def vklive(url):
    m = re.search(r'live\.vk(?:video|play)\.ru/([^/]+)/(?:playlist/[^/]+/)?(record|video)/([^/?#]+)', url)
    if not m:
        return ''
    ch, kind, rid = m.groups()
    if kind == 'video':
        r = re.search(re.escape(ch) + r'\\?/record\\?/([0-9a-fA-F-]{36})', get(url))
        rid = r.group(1) if r else rid
    api = 'https://api.live.vkvideo.ru/v1/blog/%s/public_video_stream/record/%s' % (ch, rid)
    return best(list(strings(json.loads(get(api, headers={'Referer': url})))))

def twitch(vid):
    def gql(body):
        r = get('https://gql.twitch.tv/gql', json.dumps(body).encode(), {'Client-ID': 'kimne78kx3ncx6brgo4mv6wki5h1ko', 'Content-Type': 'application/json'})
        return json.loads(r)['data']['video']
    lines = [gql({'query': 'query{video(id:"%s"){description}}' % vid}).get('description') or '']
    ch = gql({'operationName': 'VideoPlayer_ChapterSelectButtonVideo', 'variables': {'includePrivate': False, 'videoID': vid}, 'extensions': {'persistedQuery': {'version': 1, 'sha256Hash': '71835d5ef425e154bf282453a926d99b328cdc5e32f36d3a209d0f4778b41203'}}})
    for e in ((ch.get('moments') or {}).get('edges') or []):
        s = e['node']['positionMilliseconds'] // 1000
        lines.append('%d:%02d:%02d %s' % (s // 3600, s % 3600 // 60, s % 60, e['node'].get('description') or ''))
    return '\n'.join(lines)

def source(url):
    m = re.search(r'(?:youtu\.be/|youtube\.com/(?:watch\?(?:.*&)?v=|live/|embed/|shorts/))([\w-]{11})', url)
    if m:
        return 'yt', lambda: youtube(m.group(1))
    if re.search(r'live\.vk(video|play)\.ru/', url):
        return 'vk', lambda: vklive(url)
    m = re.search(r'(?:vk\.com|vk\.ru|vkvideo\.ru)/.*?(?:video|live)(-?\d+)_(\d+)', url)
    if m:
        return 'vk', lambda: vk(m.group(1), m.group(2))
    m = re.search(r'twitch\.tv/(?:videos|[^/]+/video)/(\d+)', url)
    if m:
        return 'tw', lambda: twitch(m.group(1))
    return None

def main():
    topics = load(ROOT / 'wiki' / 'topics.json')    streams = {s['id']: s for s in load(ROOT / 'streams' / 'streams.json')}
    for t in topics:
        for r in t.get('streams', []):
            if r.get('records'):
                streams.setdefault(r['id'], {'link': '', 'more': r['records'], 'num': r.get('title')})
    data = load(OUT) if OUT.exists() else {}
    for sid in dict.fromkeys(r['id'] for t in topics for r in t.get('streams', [])):
        s = streams.get(sid)
        if not s:
            continue
        urls = [s.get('link'), s.get('vk'), s.get('twitch')] + [x.get('url') for x in s.get('more') or []]
        done = set()
        for url in filter(None, urls):
            src = source(url)
            if not src or src[0] in done:
                continue
            kind, fetch = src
            try:
                found = marks(fetch())
            except Exception as e:
                print('#%s %s: ошибка: %s' % (s.get('num'), kind, e))
                continue
            print('#%s %s: таймкодов %d' % (s.get('num'), kind, len(found)))
            if found:
                data.setdefault(sid, {})[kind] = '\n'.join(found)
                done.add(kind)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
    print('Готово: ' + str(OUT))

if __name__ == '__main__':
    main()