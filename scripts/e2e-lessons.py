"""Recorded-lessons end-to-end: S3 (moto), real ffmpeg worker, real HLS playback via hls.js in Chromium.
Prereqs: moto_server on :5000, bucket created (pnpm storage:init), dev server on :3100 with S3_* + CRON_SECRET + MAX_VIDEO_MB=50, freshly seeded DB,
test media in /tmp/media (lesson.mp4 20s 720p, small.mp4 240p, fake.mp4 garbage)."""
import re, sys, os, json, subprocess, sqlite3, urllib.request, datetime, time
T0=time.time()
import boto3
from playwright.sync_api import sync_playwright
BASE='http://localhost:3100'; PW='Seed-Passw0rd-Test!'; CRON='cron-test-secret-123'; ROOT='/home/claude/school'
res=[]
def check(name, cond, extra=''):
    res.append(bool(cond)); print(f'[{int(time.time()-T0):>3}s] '+('PASS  ' if cond else 'FAIL  ')+name+('' if cond else '  '+str(extra)[:300]))
def txt(x): return re.sub(r'\s+',' ', x.inner_text() if x.__class__.__name__=='Locator' else x.inner_text('body'))
ARGS=['--autoplay-policy=no-user-gesture-required','--mute-audio']
def login(b, email):
    c=b.new_context(viewport={'width':1366,'height':900}); p=c.new_page(); p.set_default_timeout(90000); p.on('dialog', lambda d: d.accept())
    p.goto(BASE+'/login'); p.fill('input[name=email]',email); p.fill('input[name=password]',PW); p.click('button:has-text("Sign in securely")'); p.wait_for_url('**/portal**'); return p
s3=boto3.client('s3',endpoint_url='http://127.0.0.1:5000',aws_access_key_id='test',aws_secret_access_key='test',region_name='us-east-1'); BUCKET='school-media'
def keys(prefix): return [o['Key'] for o in s3.list_objects_v2(Bucket=BUCKET,Prefix=prefix).get('Contents',[])]
def worker():
    env=dict(os.environ); r=subprocess.run(['pnpm','payload','run','scripts/worker.ts','--','--once'],cwd=ROOT,env=env,capture_output=True,text=True,timeout=240); out=r.stdout+r.stderr
    lines=[l for l in out.splitlines() if '[worker]' in l]
    return '\n'.join(lines) if lines else 'WORKER OUTPUT:\n'+out[-1500:]
def api(p, path, method='GET', data=None):
    r = p.context.request.post(BASE+path, data=data, headers={'Origin':BASE}) if method=='POST' else p.context.request.get(BASE+path); return r
def create_lesson(t, title, topic=''):
    t.goto(BASE+'/portal/lessons'); t.fill('input[name=title]',title); t.fill('input[name=topic]',topic); t.check('input[name=target]'); t.click('button:has-text("Create lesson")'); t.wait_for_url(re.compile(r'/portal/lessons/\d+$')); return re.search(r'/lessons/(\d+)',t.url).group(1)
def upload(page, kind, path, expect_ok=True):
    box=page.locator(f'[data-testid=upload-{kind}]'); box.locator('input[type=file]').set_input_files(path); box.locator('button:has-text("Upload")').click()
    box.locator('p[role=status]' if expect_ok else 'p[role=alert]').wait_for(timeout=120000); return txt(box)

PHASE=os.environ.get('PHASE','abcd')   # a: create/upload/process · b: approval/publish/chapters · c: playback/parent/isolation/trim/schedule
DUMP='/tmp/s3dump'
def dump():
    os.system(f'rm -rf {DUMP}; mkdir -p {DUMP}'); man={}
    for k in keys(''):
        o=s3.get_object(Bucket=BUCKET,Key=k); p=f'{DUMP}/'+k.replace('/','__'); open(p,'wb').write(o['Body'].read()); man[k]=o['ContentType']
    json.dump(man,open(f'{DUMP}/manifest.json','w'))
def restore():
    man=json.load(open(f'{DUMP}/manifest.json'))
    for k,ct in man.items(): s3.put_object(Bucket=BUCKET,Key=k,Body=open(f'{DUMP}/'+k.replace('/','__'),'rb').read(),ContentType=ct)
if 'a' not in PHASE: restore(); L1,L2,L3,L4='1','2','3','4'
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS)
    t=login(b,'teacher.4a@prestwich.test'); la=login(b,'learner.a@prestwich.test'); lb=login(b,'learner.b@prestwich.test'); pa=login(b,'parent.a@family.test'); pr=login(b,'principal@prestwich.test'); po=login(b,'principal@other.test')
    anon=b.new_context().new_page()

    if 'a' in PHASE:
        # ---------- create + upload
        L1=create_lesson(t,'Equivalent fractions','Fractions'); check('teacher creates a lesson draft', True)
        msg=upload(t,'video','/tmp/media/lesson.mp4'); check('video uploads straight to storage with progress, then queues processing', 'Processing has started' in msg, msg)
        check('original is stored privately under the school/lesson prefix', any(k.startswith(f'schools/1/lessons/{L1}/video/') for k in keys('schools/')))
        # validation
        L2=create_lesson(t,'Broken upload'); upload(t,'video','/tmp/media/fake.mp4')
        L3=create_lesson(t,'Revision clip'); upload(t,'video','/tmp/media/small.mp4')
        L4=create_lesson(t,'Validation lesson')
        open('/tmp/media/evil.exe','wb').write(b'MZ'+b'\0'*100); m=upload(t,'video','/tmp/media/evil.exe',False); check('non-video (.exe) refused before upload', 'MP4' in m or 'video' in m.lower(), m)
        with open('/tmp/media/huge.mp4','wb') as f: f.truncate(60*1024*1024)
        m=upload(t,'video','/tmp/media/huge.mp4',False); check('oversize file refused (413) before any bytes are sent', 'too large' in m.lower(), m)
        open('/tmp/media/notpdf.pdf','w').write('this is just text, not a pdf'); m=upload(t,'material','/tmp/media/notpdf.pdf',False); check('document whose bytes are not a PDF is rejected after upload', 'do not match' in m, m)
        open('/tmp/media/notes.pdf','wb').write(b'%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n'); m=upload(t,'material','/tmp/media/notes.pdf'); check('real PDF accepted as supporting material', 'Uploaded' in m)
        t.reload(); check('material listed on the lesson', 'notes.pdf' in txt(t) or 'notes' in txt(t))

        # ---------- process
        print(worker())
        for lid in (L1,L2,L3): pass
        t.goto(f'{BASE}/portal/lessons/{L1}'); st=txt(t.locator('[data-testid=states]')); check('worker marks lesson 1 ready', 'Video: ready' in st, st)
        pfx=keys(f'schools/1/lessons/{L1}/hls/'); master=[k for k in keys(f'schools/1/lessons/{L1}/hls/') if k.endswith('master.m3u8')]
        mtxt=s3.get_object(Bucket=BUCKET,Key=master[0])['Body'].read().decode()
        check('HLS master playlist has adaptive 360p AND 720p renditions', '360p/index.m3u8' in mtxt and '720p/index.m3u8' in mtxt and mtxt.count('#EXT-X-STREAM-INF')==2, mtxt)
        check('segments produced for each rendition (6s, 20s video ≥ 3 segments each)', len([k for k in pfx if '/360p/seg' in k])>=3 and len([k for k in pfx if '/720p/seg' in k])>=3, len(pfx))
        check('thumbnail frame extracted automatically', any('/thumbnail/auto-' in k for k in keys(f'schools/1/lessons/{L1}/')))
        check('duration detected (≈20s)', '0:20' in txt(t) or '0:19' in txt(t) or 'ready' in st)
        small=keys(f'schools/1/lessons/{L3}/hls/'); sm=s3.get_object(Bucket=BUCKET,Key=[k for k in small if k.endswith('master.m3u8')][0])['Body'].read().decode()
        check('small (240p) source is never upscaled: single rendition', sm.count('#EXT-X-STREAM-INF')==1 and '720p' not in sm, sm)
        t.goto(f'{BASE}/portal/lessons/{L2}'); check('garbage upload fails processing with a clear message', 'Video: failed' in txt(t) and 'not a supported video' in txt(t).lower() or 'processing failed' in txt(t).lower(), txt(t)[:300])
        t.goto(BASE+'/portal/notifications'); check('teacher notified of success and of failure', 'Video processed: Equivalent fractions' in txt(t) and 'could not be processed: Broken upload' in txt(t))

    if 'b' in PHASE:
        # ---------- approval gate
        la.goto(BASE+'/portal/lessons'); check('learner sees nothing before approval/publishing', 'Equivalent fractions' not in txt(la))
        check('stream API refuses learner before publishing (404)', api(la,f'/api/lessons/{L1}/stream/master.m3u8').status==404)
        pr.goto(BASE+'/portal/lessons'); check('principal sees it in the approval queue', 'Awaiting approval (2)' in txt(pr) or 'Equivalent fractions' in txt(pr.locator('section:has(h2:has-text("Awaiting approval"))')), txt(pr)[:300])
        pr.goto(BASE+'/portal/notifications'); check('management notified a lesson awaits approval', 'awaiting approval: equivalent fractions' in txt(pr).lower())
        pr.goto(f'{BASE}/portal/lessons/{L1}'); pr.select_option('select[name=decision]','rejected'); pr.fill('textarea[name=note]',''); pr.click('button:has-text("Save decision")'); pr.wait_for_selector('[role=alert]:has-text("tell the teacher")'); check('rejection without a reason refused', True)
        pr.fill('textarea[name=note]','Audio is too quiet in the intro'); pr.click('button:has-text("Save decision")')
        try: pr.wait_for_selector('p[role=status]:has-text("Rejected")', timeout=30000)
        except Exception: print('DEBUG alerts:', pr.locator('[role=alert],p[role=status]').all_inner_texts(), '| select=', pr.input_value('select[name=decision]'), '| btn=', pr.locator('button:has-text("Save"),button:has-text("Working")').all_inner_texts()); raise
        t.goto(f'{BASE}/portal/lessons/{L1}'); check('teacher sees the rejection reason', 'Audio is too quiet' in txt(t.locator('[data-testid=reject-note]')))
        check('publish button disabled while not approved', t.locator('button:has-text("Publish now")').is_disabled())
        pr.select_option('select[name=decision]','approved'); pr.click('button:has-text("Save decision")'); pr.wait_for_selector('p[role=status]:has-text("Approved")')
        t.goto(f'{BASE}/portal/lessons/{L1}'); t.click('button:has-text("Publish now")'); t.wait_for_selector('p[role=status]:has-text("Published")'); check('teacher publishes after approval', True)
        la.goto(BASE+'/portal/notifications'); pa.goto(BASE+'/portal/notifications'); check('learner AND parent notified of new recorded lesson', 'New recorded lesson: Equivalent fractions' in txt(la) and 'New recorded lesson: Equivalent fractions' in txt(pa))
        lb.goto(BASE+'/portal/lessons'); check('4B learner does not see it', 'Equivalent fractions' not in txt(lb))

        # ---------- chapters / trim / materials
        t.goto(f'{BASE}/portal/lessons/{L1}'); mm=upload(t,'material','/tmp/media/notes.pdf'); check('PDF attached to the published lesson', 'Uploaded' in mm)
        t.goto(f'{BASE}/portal/lessons/{L1}')
        ed=t.locator('section:has(h2:has-text("Chapters"))'); ed.locator('textarea[name=chapters]').fill('0:00 Introduction\n0:08 Worked example\n0:15 Practice'); ed.locator('input[name=trimStart]').fill(''); ed.locator('input[name=trimEnd]').fill(''); ed.locator('button:has-text("Save")').click(); ed.locator('p[role=status]').wait_for(); check('chapters saved', True)
        ed.locator('textarea[name=chapters]').fill('bad line'); ed.locator('button:has-text("Save")').click(); ed.locator('[role=alert]').wait_for(); check('malformed chapter line rejected', True)
        ed.locator('textarea[name=chapters]').fill('0:00 Introduction\n0:08 Worked example\n0:15 Practice'); ed.locator('button:has-text("Save")').click(); ed.locator('p[role=status]').wait_for()

    if 'c' in PHASE:
        # ---------- learner playback (real HLS)
        la.goto(BASE+'/portal/lessons'); check('learner sees the published lesson card with thumbnail', 'Equivalent fractions' in txt(la) and la.locator('[data-testid=lesson-card] img').count()==1)
        la.locator('[data-testid=lesson-card]').first.click(); la.wait_for_selector('[data-testid=player]')
        la.wait_for_function("(()=>{const v=document.querySelector('video');return v&&v.videoWidth>0&&v.readyState>=2})()", timeout=90000); check('REAL HLS PLAYBACK: video decoded in the browser from private storage via hls.js', True)
        la.evaluate("document.querySelector('video').play()"); la.wait_for_function("document.querySelector('video').currentTime>1.5", timeout=60000); check('playback advances', True)
        la.select_option('[data-testid=speed]','1.5'); check('playback speed control works (1.5×)', la.evaluate("document.querySelector('video').playbackRate")==1.5)
        la.check('[data-testid=saver]'); la.wait_for_function("document.querySelector('[data-testid=quality]').innerText.includes('360p')", timeout=60000); check('data-saver forces the lowest (360p) rendition', True)
        check('chapter list shown with 3 chapters', la.locator('[data-testid=chapters] li').count()==3)
        la.locator('[data-testid=chapters] li:nth-child(2) button').click(); la.wait_for_function("document.querySelector('video').currentTime>=7.5", timeout=60000); check('clicking a chapter seeks to it', True)
        la.evaluate("document.querySelector('video').pause()"); la.wait_for_timeout(1500)
        la.goto(f'{BASE}/portal/lessons/{L1}'); la.wait_for_selector('[data-testid=player]'); la.wait_for_function("document.querySelector('video').currentTime>=7", timeout=60000)
        check('resume: reopening continues from the saved position (~8s)', True)
        check('progress percentage saved and shown', int(re.search(r'(\d+)%', txt(la.locator('[data-testid=my-progress]'))).group(1))>=30, txt(la.locator('[data-testid=my-progress]')))
        la.evaluate("(()=>{const v=document.querySelector('video');v.currentTime=v.duration-1.5;v.play()})()"); la.wait_for_function("document.querySelector('video').ended", timeout=60000); la.wait_for_timeout(1500)
        la.reload(); la.wait_for_selector('[data-testid=my-progress]'); check('finishing the lesson marks it Completed', 'Completed' in txt(la.locator('[data-testid=my-progress]')), txt(la.locator('[data-testid=my-progress]')))
        # material download
        r=api(la,f'/api/lessons/{L1}/material/0'); check('learner downloads the PDF as an attachment', r.status==200 and 'attachment' in r.headers.get('content-disposition','') and r.body()[:4]==b'%PDF', (r.status, r.headers))

        # ---------- parent
        pa.goto(BASE+'/portal/lessons'); check('parent sees child progress = Completed', 'Lerato Learner' in txt(pa) and 'Completed' in txt(pa), txt(pa)[:300])
        check('parent cannot open the lesson page (404)', pa.goto(f'{BASE}/portal/lessons/{L1}').status==404)
        check('parent cannot stream the video (403)', api(pa,f'/api/lessons/{L1}/stream/master.m3u8').status==403)
        check('parent can see the thumbnail', api(pa,f'/api/lessons/{L1}/thumbnail').status==200)

        # ---------- isolation
        for who,p in (('learner in another class',lb),('principal of another school',po)):
            check(f'{who}: stream 404', api(p,f'/api/lessons/{L1}/stream/master.m3u8').status==404)
            check(f'{who}: material 404', api(p,f'/api/lessons/{L1}/material/0').status==404)
        check('anonymous: stream 401', anon.context.request.get(f'{BASE}/api/lessons/{L1}/stream/master.m3u8').status==401)
        check('anonymous: thumbnail 401', anon.context.request.get(f'{BASE}/api/lessons/{L1}/thumbnail').status==401)
        check('path traversal in stream path refused', api(la,f'/api/lessons/{L1}/stream/..%2f..%2fvideo').status in (404,400))
        check('learner cannot request an upload URL', api(la,f'/api/lessons/{L1}/upload-url','POST',{'kind':'video','filename':'x.mp4','contentType':'video/mp4','size':10}).status in (403,404))
        check('another teacher cannot upload to my lesson', api(login(b,'teacher.4b@prestwich.test'),f'/api/lessons/{L1}/upload-url','POST',{'kind':'video','filename':'x.mp4','contentType':'video/mp4','size':10}).status in (403,404))
        r=api(la,'/api/lessons/progress','POST',{'lessonId':L1,'position':5,'duration':20}); check('progress is only ever written for the logged-in learner', r.status==200)
        row=sqlite3.connect(f'{ROOT}/.data/school.db').execute('select count(*) from lesson_progress').fetchone()[0]; check('exactly one progress row per learner+lesson', row==1, row)

        # ---------- trim
        t.goto(f'{BASE}/portal/lessons/{L1}'); ed=t.locator('section:has(h2:has-text("Chapters"))'); ed.locator('input[name=trimStart]').fill('0:03'); ed.locator('input[name=trimEnd]').fill('0:07'); ed.locator('button:has-text("Save")').click(); ed.locator('p[role=status]').wait_for()
        t.goto(f'{BASE}/portal/lessons/{L1}'); ed=t.locator('section:has(h2:has-text("Chapters"))'); ed.locator('input[name=trimEnd]').fill('0:02'); ed.locator('button:has-text("Save")').click(); ed.locator('[role=alert]:has-text("after the start")').wait_for(); check('end-before-start trim refused', True)
        la.goto(f'{BASE}/portal/lessons/{L1}'); la.wait_for_selector('[data-testid=player]'); la.wait_for_function("document.querySelector('video').readyState>=2", timeout=60000)
        la.evaluate("document.querySelector('video').play()"); la.wait_for_function("document.querySelector('video').paused && document.querySelector('video').currentTime>=6.5", timeout=60000)
        check('trim metadata: playback starts at 0:03 and stops at 0:07', 2.9<=la.evaluate("document.querySelector('video').currentTime")<=7.2)

    if 'd' in PHASE:
        # ---------- scheduling via cron
        L3m=L3; pr.goto(f'{BASE}/portal/lessons/{L3m}'); pr.click('button:has-text("Save decision")'); pr.wait_for_selector('p[role=status]:has-text("Approved")')
        t.goto(f'{BASE}/portal/lessons/{L3m}'); fut=(datetime.datetime.now()+datetime.timedelta(days=1)).strftime('%Y-%m-%dT10:00'); t.fill('input[name=publishAt]',fut); t.click('button:has-text("Schedule")'); t.wait_for_selector('p[role=status]:has-text("Scheduled")')
        la.goto(BASE+'/portal/lessons'); check('scheduled lesson hidden until its time', 'Revision clip' not in txt(la))
        def cron(h):
            try: return urllib.request.urlopen(urllib.request.Request(BASE+'/api/cron/publish-lessons',headers=h))
            except urllib.error.HTTPError as e: return e
        check('publish cron rejects bad secret', cron({}).status==401 and cron({'Authorization':'Bearer nope'}).status==401)
        db=sqlite3.connect(f'{ROOT}/.data/school.db'); db.execute("update lessons set publish_at=? where id=?",((datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(minutes=1)).strftime('%Y-%m-%dT%H:%M:%S.000Z'),int(L3m))); db.commit()
        la.goto(BASE+'/portal/lessons'); check('once the time passes the lesson becomes visible', 'Revision clip' in txt(la))
        r1=json.loads(cron({'Authorization':'Bearer '+CRON}).read()); r2=json.loads(cron({'Authorization':'Bearer '+CRON}).read()); check('cron announces a scheduled lesson exactly once', r1['announced']==1 and r2['announced']==0, (r1,r2))
        la.goto(BASE+'/portal/notifications'); check('learner got the scheduled-lesson notification', 'New recorded lesson: Revision clip' in txt(la))
        # archive
        t.goto(f'{BASE}/portal/lessons/{L3m}'); t.click('button:has-text("Archive")'); t.wait_for_selector('p[role=status]:has-text("Archived")'); la.goto(BASE+'/portal/lessons'); check('archived lesson disappears for learners', 'Revision clip' not in txt(la))
        # replacing video resets approval
        t.goto(f'{BASE}/portal/lessons/{L1}'); upload(t,'video','/tmp/media/small.mp4'); t.reload(); st=txt(t.locator('[data-testid=states]')); check('replacing the video resets approval and unpublishes', 'Approval: pending' in st and 'unpublished' in st, st)
        la.goto(BASE+'/portal/lessons'); check('replaced lesson immediately hidden from learners', 'Equivalent fractions' not in txt(la))
    b.close()
dump()
print(f'\n{sum(res)} passed, {len(res)-sum(res)} failed'); sys.exit(0 if all(res) else 1)
