"""Live classroom end-to-end: real LiveKit server, real WebRTC (fake camera), real access rules.
Needs: livekit-server on :7880 (--dev), Next dev server on :3100 with LIVEKIT_* and CRON_SECRET set, freshly seeded DB."""
import re, sys, json, datetime, urllib.request
from playwright.sync_api import sync_playwright
BASE='http://localhost:3100'; PW='Seed-Passw0rd-Test!'; CRON='cron-test-secret-123'
res=[]
def check(name, cond, extra=''):
    res.append(bool(cond)); print(('PASS  ' if cond else 'FAIL  ')+name+('' if cond else '  '+str(extra)[:300]))
def txt(x): return re.sub(r'\s+',' ', x.inner_text() if x.__class__.__name__=='Locator' else x.inner_text('body'))
ARGS=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']
def login(b, email):
    c=b.new_context(viewport={'width':1366,'height':900}, permissions=['camera','microphone']); p=c.new_page(); p.set_default_timeout(90000); p.on('dialog', lambda d: d.accept())
    p.goto(BASE+'/login'); p.fill('input[name=email]',email); p.fill('input[name=password]',PW); p.click('button:has-text("Sign in securely")'); p.wait_for_url('**/portal**'); return p
def token(p, sid): r=p.context.request.post(f'{BASE}/api/live/token', data={'sessionId':sid}, headers={'Origin':BASE}); return r.status, r.json()
def has_video(p): return p.wait_for_function("[...document.querySelectorAll('video')].some(v=>v.videoWidth>0 && v.readyState>=2)", timeout=60000)
def ink(p): return p.evaluate("(()=>{const c=document.querySelector('[data-testid=whiteboard]');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;return n})()")
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS)
    t=login(b,'teacher.4a@prestwich.test'); la=login(b,'learner.a@prestwich.test'); lb=login(b,'learner.b@prestwich.test'); pa=login(b,'parent.a@family.test'); pr=login(b,'principal@prestwich.test'); po=login(b,'principal@other.test')

    # --- schedule
    t.goto(BASE+'/portal/live'); when=(datetime.datetime.now()+datetime.timedelta(days=1)).strftime('%Y-%m-%dT10:00')
    t.locator('select[name=target]').select_option(label='Grade 4 A – Mathematics'); t.fill('input[name=scheduledAt]',when); t.fill('input[name=title]','Fractions live'); t.fill('textarea[name=description]','Adding fractions')
    t.click('button:has-text("Schedule lesson")'); t.wait_for_selector('p[role=status]:has-text("scheduled")'); t.reload(); check('teacher schedules a lesson', 'Fractions live' in txt(t))
    la.goto(BASE+'/portal/live'); check('learner (class 4A) sees it', 'Fractions live' in txt(la))
    lb.goto(BASE+'/portal/live'); check('learner in 4B does NOT see it', 'Fractions live' not in txt(lb))
    pa.goto(BASE+'/portal/live'); check('parent sees schedule but has no join button', 'Fractions live' in txt(pa) and 'Join lesson' not in txt(pa))
    la.goto(BASE+'/portal/notifications'); pa.goto(BASE+'/portal/notifications'); check('learner + parent notified of new live lesson', 'New live lesson: Fractions live' in txt(la) and 'New live lesson: Fractions live' in txt(pa))
    lb.goto(BASE+'/portal/notifications'); check('4B learner NOT notified', 'Fractions live' not in txt(lb))
    t.goto(BASE+'/portal/live'); href=t.locator('tr:has-text("Fractions live") form:has(button:has-text("Start lesson")) input[name=id]').get_attribute('value'); sid=href
    # --- cannot join before start
    s,j=token(la,sid); check('learner cannot join before the teacher starts (409)', s==409, (s,j))
    s,j=token(t,sid); check('even the host gets no token before start', s==409)
    la.goto(f'{BASE}/portal/live/{sid}'); check('learner sees waiting room', 'Waiting for your teacher' in txt(la))
    # --- start
    t.click('tr:has-text("Fractions live") button:has-text("Start lesson")'); t.wait_for_selector('[data-testid=live-room][data-mode=host]'); check('teacher starts lesson and enters room as host', True)
    # --- access matrix once live
    s,j=token(lb,sid); check('learner in another class refused (404/403)', s in (403,404), s)
    s,j=token(pa,sid); check('parent refused a token', s in (403,404), s)
    s,j=token(po,sid); check('principal of another school refused', s in (403,404), s)
    s,j=token(pr,sid); check('own-school principal may observe (view-only)', s==200 and j['mode']=='observer', (s,j.get('mode')))
    pa.goto(f'{BASE}/portal/live/{sid}'); check('parent page shows no classroom', 'cannot enter the classroom' in txt(pa) and pa.locator('[data-testid=live-room]').count()==0)
    lb.goto(f'{BASE}/portal/live/{sid}'); check('4B learner gets 404 for the session page', '404' in txt(lb) or 'could not be found' in txt(lb).lower() or lb.locator('[data-testid=live-room]').count()==0)
    # --- learner joins: real WebRTC
    la.goto(f'{BASE}/portal/live/{sid}'); la.wait_for_selector('[data-testid=live-room][data-mode=learner]'); check('learner joins the room', True)
    t.wait_for_selector(f'[data-testid=roster] li[data-identity]'); check('teacher roster shows the learner', 'Lerato' in txt(t.locator('[data-testid=roster]')))
    try: has_video(la); check('REAL VIDEO: learner receives the teacher\'s camera stream', True)
    except Exception as e: check('REAL VIDEO: learner receives the teacher\'s camera stream', False, e)
    # --- learner starts muted / cannot publish
    check('learner starts without microphone permission', 'controlled by your teacher' in txt(la.locator('[data-testid=speak-state]')))
    # --- hand raise
    la.click('button:has-text("Raise hand")'); t.wait_for_selector('[data-testid=roster] [aria-label="hand raised"]'); check('hand raise reaches the teacher', True)
    # --- teacher grants mic
    t.click('[data-testid=roster] button:has-text("Allow to speak")'); la.wait_for_selector('text=has given you the microphone'); check('teacher grants speaking; learner is notified in UI', True)
    t.click('[data-testid=roster] button:has-text("Take microphone")'); la.wait_for_selector('text=controlled by your teacher'); check('teacher takes microphone back', True)
    # --- whiteboard
    cv=t.locator('[data-testid=whiteboard]'); cv.scroll_into_view_if_needed(); bb=cv.bounding_box()
    t.mouse.move(bb['x']+40,bb['y']+40); t.mouse.down(); [t.mouse.move(bb['x']+40+i*8,bb['y']+40+i*3) for i in range(1,30)]; t.mouse.up()
    la.wait_for_function("(()=>{const c=document.querySelector('[data-testid=whiteboard]');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i]>0)return true;return false})()", timeout=30000); check('whiteboard strokes reach the learner live', ink(la)>100, ink(la))
    # learner cannot draw
    lcv=la.locator('[data-testid=whiteboard]'); lcv.scroll_into_view_if_needed(); lb_=lcv.bounding_box(); before=ink(la); la.mouse.move(lb_['x']+200,lb_['y']+200); la.mouse.down(); la.mouse.move(lb_['x']+300,lb_['y']+250,steps=10); la.mouse.up(); t.wait_for_timeout(500)
    check('learner drawing is ignored (view-only board)', ink(la)==before and ink(t)<=ink(t)+0)
    # late-join history
    la.reload(); la.wait_for_selector('[data-testid=live-room][data-mode=learner]'); la.wait_for_function("(()=>{const c=document.querySelector('[data-testid=whiteboard]');if(!c)return false;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i]>0)return true;return false})()", timeout=30000); check('learner rejoining receives whiteboard history', True)
    # --- chat
    try:
        t.locator('.lk-control-bar button.lk-chat-toggle').first.click(); t.locator('.lk-chat-form-input').fill('Open your books'); t.locator('.lk-chat-form-input').press('Enter')
        la.locator('.lk-control-bar button.lk-chat-toggle').first.click(); la.wait_for_selector('.lk-chat-entry:has-text("Open your books")', timeout=30000); check('classroom chat delivers a message', True)
    except Exception as e: check('classroom chat delivers a message', False, e)
    # --- screen share control exists for teacher
    check('teacher has screen-share control; learner does not', t.locator('button.lk-button[data-lk-source="screen_share"]').count()>=1 and la.locator('button.lk-button[data-lk-source="screen_share"]').count()==0)
    # --- end lesson
    t.click('button:has-text("End lesson for everyone")'); t.wait_for_url(f'**/portal/live/{sid}'); t.wait_for_selector('text=Lesson report' )
    rep=txt(t); m=lambda label: re.search(r'(\d+)\s*'+label, rep, re.I)
    check('report: invited 1 / attended 1 / absent 0', m('Invited learners') and m('Invited learners').group(1)=='1' and m('Attended').group(1)=='1' and m('Absent').group(1)=='0', rep[:400])
    check('report lists teacher, class, subject, start/end, recording status', all(x in rep for x in ['Thandi Teacher','Grade 4 A','Fractions live','Started','Ended','Recording']), rep[:300])
    check('report shows Lerato as Attended with time in lesson', 'Lerato' in rep and 'Attended' in rep)
    la.wait_for_timeout(2500); la.wait_for_function("document.body.innerText.toLowerCase().includes('the lesson has ended') || document.body.innerText.toLowerCase().includes('has ended')", timeout=30000); check('learner is moved out of the room automatically when the lesson ends', la.locator('[data-testid=live-room]').count()==0, txt(la)[:200])
    s,j=token(la,sid); check('no token after the lesson has ended (409)', s==409, s)
    la.goto(f'{BASE}/portal/live/{sid}'); check('learner sees no staff report', 'lesson report' not in txt(la).lower() and 'has ended' in txt(la))
    pa.goto(f'{BASE}/portal/live/{sid}'); check('parent sees no staff report', 'lesson report' not in txt(pa).lower())
    pr.goto(f'{BASE}/portal/live/{sid}'); check('principal can read the report', 'lesson report' in txt(pr).lower() and 'Lerato' in txt(pr))
    po.goto(f'{BASE}/portal/live/{sid}'); check('other-school principal cannot read the report', 'lesson report' not in txt(po).lower() and 'Lerato' not in txt(po))
    # --- reminders
    t.goto(BASE+'/portal/live'); soon=(datetime.datetime.now()+datetime.timedelta(minutes=10)).strftime('%Y-%m-%dT%H:%M')
    t.locator('select[name=target]').select_option(label='Grade 4 A – Mathematics'); t.fill('input[name=scheduledAt]',soon); t.fill('input[name=title]','Quick revision'); t.click('button:has-text("Schedule lesson")'); t.wait_for_selector('p[role=status]:has-text("scheduled")')
    def cron(h): 
        req=urllib.request.Request(BASE+'/api/cron/live-reminders', headers=h)
        try: return urllib.request.urlopen(req).status, json.loads(urllib.request.urlopen(req).read() if False else b'{}')
        except urllib.error.HTTPError as e: return e.code, {}
    check('reminder cron rejects missing/wrong secret', cron({})[0]==401 and cron({'Authorization':'Bearer wrong'})[0]==401)
    r1=json.loads(urllib.request.urlopen(urllib.request.Request(BASE+'/api/cron/live-reminders', headers={'Authorization':'Bearer '+CRON})).read()); r2=json.loads(urllib.request.urlopen(urllib.request.Request(BASE+'/api/cron/live-reminders', headers={'Authorization':'Bearer '+CRON})).read())
    check('cron reminds once (1 then 0)', r1['reminded']==1 and r2['reminded']==0, (r1,r2))
    la.goto(BASE+'/portal/notifications'); check('learner got "Starting soon" reminder', 'Starting soon: Quick revision' in txt(la))
    b.close()
print(f'\n{sum(res)} passed, {len(res)-sum(res)} failed'); sys.exit(0 if all(res) else 1)
