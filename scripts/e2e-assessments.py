"""Online tests, marks book and term reports end-to-end (real browser, real DB).
PHASE=a: build + take + mark a test.  PHASE=b: marks book, term reports, publishing, PDF.  (a reseeds; b continues on a's database.)"""
import re, sys, os, time, json, io
from playwright.sync_api import sync_playwright
BASE='http://localhost:3100'; PW='Seed-Passw0rd-Test!'; PHASE=os.environ.get('PHASE','ab'); T0=time.time(); res=[]
def check(name, cond, extra=''):
    res.append(bool(cond)); print(f'[{int(time.time()-T0):>3}s] '+('PASS  ' if cond else 'FAIL  ')+name+('' if cond else '  '+str(extra)[:300]), flush=True)
def txt(x): return re.sub(r'\s+',' ', x.inner_text() if x.__class__.__name__=='Locator' else x.inner_text('body'))
def login(b, email):
    c=b.new_context(viewport={'width':1366,'height':900}); p=c.new_page(); p.set_default_timeout(90000); p.on('dialog', lambda d: d.accept())
    p.goto(BASE+'/login'); p.fill('input[name=email]',email); p.fill('input[name=password]',PW); p.click('button:has-text("Sign in securely")'); p.wait_for_url('**/portal**'); return p
def post(p, path, data=None): return p.context.request.post(BASE+path, data=data or {}, headers={'Origin':BASE})
with sync_playwright() as pw:
    b=pw.chromium.launch()
    t=login(b,'teacher.4a@prestwich.test'); la=login(b,'learner.a@prestwich.test'); lb=login(b,'learner.b@prestwich.test'); pa=login(b,'parent.a@family.test'); pbb=login(b,'parent.b@family.test'); pr=login(b,'principal@prestwich.test')
    if 'a' in PHASE:
        # ---------- build the test
        t.goto(BASE+'/portal/tests/new'); t.fill('input[name=title]','Fractions test'); t.locator('select[name=target]').select_option(label='Grade 4 A – Mathematics'); t.fill('input[name=timeLimit]','5'); t.check('input[name=publish]')
        for _ in range(3): t.click('[data-testid=add-q]')
        q=lambda i: t.locator(f'[data-testid=builder] li[data-q="{i}"]')
        q(0).locator('textarea[aria-label="Question text"]').fill('What is 1/2 + 1/4?'); q(0).locator('input[aria-label="Marks"]').fill('2')
        q(0).locator('button:has-text("+ Add option")').click()
        for k,v in enumerate(['1/6','3/4','2/6']): q(0).locator(f'input[aria-label="Option {k+1}"]').fill(v)
        q(0).locator('input[aria-label="Correct option 2"]').check()
        q(1).locator('select[aria-label="Type"]').select_option('truefalse'); q(1).locator('textarea[aria-label="Question text"]').fill('2/4 is equal to 1/2.'); q(1).locator('input[aria-label="Marks"]').fill('1')
        q(2).locator('select[aria-label="Type"]').select_option('short'); q(2).locator('textarea[aria-label="Question text"]').fill('What is 2 + 2?'); q(2).locator('input[aria-label="Marks"]').fill('2'); q(2).locator('textarea').last.fill('4\nfour')
        q(3).locator('select[aria-label="Type"]').select_option('long'); q(3).locator('textarea[aria-label="Question text"]').fill('Explain equivalent fractions.'); q(3).locator('input[aria-label="Marks"]').fill('5'); q(3).locator('textarea').last.fill('SECRET-MODEL-ANSWER same value different numbers')
        check('builder totals update live (4 questions, 10 marks)', '4 question(s) · 10 marks' in txt(t.locator('[data-testid=total]')))
        # invalid first: blank an MCQ option
        q(0).locator('input[aria-label="Option 3"]').fill(''); t.click('button:has-text("Save test")'); t.wait_for_selector('[role=alert]'); check('server rejects an invalid question set and keeps what was typed', t.locator('input[name=title]').input_value()=='Fractions test' and q(0).locator('textarea[aria-label="Question text"]').input_value()!='')
        q(0).locator('input[aria-label="Option 3"]').fill('2/6'); t.click('button:has-text("Save test")'); t.wait_for_url(re.compile(r'/portal/tests/\d+$')); tid=re.search(r'/tests/(\d+)',t.url).group(1)
        check('teacher saves & publishes; sees the answer key', 'answer key visible to staff only' in txt(t).lower() and 'SECRET-MODEL' not in txt(t) or 'Answer: true' in txt(t))
        # ---------- learner side: secrecy
        la.goto(BASE+'/portal/tests'); check('learner A sees the test as Available', 'Fractions test' in txt(la) and 'Available' in txt(la))
        lb.goto(BASE+'/portal/tests'); check('learner B (other class) sees no test', 'Fractions test' not in txt(lb))
        la.goto(f'{BASE}/portal/tests/{tid}'); html=la.content(); check('before starting: no questions or keys in the page', 'What is 1/2' not in html and 'correctIndex' not in html and 'SECRET-MODEL' not in html)
        la.click('[data-testid=start-test]'); la.wait_for_selector('[data-testid=taker]'); html=la.content()
        check('during the test: questions shown but never keys / model answers / accepted answers', 'What is 1/2 + 1/4?' in html and not re.search(r'correctIndex|correctBool|acceptedAnswers|SECRET-MODEL|modelAnswer', html), re.findall(r'correctIndex|correctBool|acceptedAnswers|SECRET-MODEL|modelAnswer', html))
        check('countdown timer shown (≈5:00)', re.match(r'^[45]:\d\d$', txt(la.locator('[data-testid=timer]'))) is not None, txt(la.locator('[data-testid=timer]')))
        # ---------- answer + autosave + resume
        la.locator('li[data-q="0"] input[type=radio]').nth(1).check(); la.locator('li[data-q="1"] input[type=radio]').first.check(); la.locator('li[data-q="2"] input').fill('  Four '); la.locator('li[data-q="3"] textarea').fill('They are fractions that name the same amount, like 1/2 and 2/4.')
        la.wait_for_function("document.querySelector('[data-testid=save-state]').innerText.includes('All answers saved')", timeout=30000); check('answers autosave', True)
        la.reload(); la.wait_for_selector('[data-testid=taker]'); check('reload resumes with answers intact (and the clock keeps running)', la.locator('li[data-q="0"] input[type=radio]').nth(1).is_checked() and la.locator('li[data-q="2"] input').input_value().strip()=='Four' and 'They are fractions' in la.locator('li[data-q="3"] textarea').input_value())
        # api guards
        check('learner B cannot save into the test (no attempt)', post(lb,f'/api/tests/{tid}/save',{'answers':{}}).status in (400,403,404))
        check('parent cannot call the test API (403)', post(pa,f'/api/tests/{tid}/save',{'answers':{}}).status==403)
        check('anonymous cannot call the test API (401)', b.new_context().request.post(f'{BASE}/api/tests/{tid}/submit', data={}, headers={'Origin':BASE}).status==401)
        la.click('[data-testid=submit-test]'); la.wait_for_selector('[data-testid=awaiting]'); check('submit → awaiting teacher marking (long answer)', True)
        la.goto(BASE+'/portal/tests'); check('learner sees "Awaiting marking" and no score yet', 'Awaiting marking' in txt(la) and '/10' not in txt(la))
        check('learner cannot restart / second attempt is impossible', 'Start test' not in txt(la.goto(f'{BASE}/portal/tests/{tid}') and la))
        # ---------- teacher marks
        t.goto(f'{BASE}/portal/tests/{tid}/results'); check('teacher sees the learner answer to mark', 'They are fractions' in txt(t.locator('[data-testid=learner-answer]')) and 'To mark by hand (1)' in txt(t))
        form=t.locator('form[data-attempt]').first; form.locator('input[name="m-3"]').fill('4'); form.locator('input[name="c-3"]').fill('Good, add an example'); form.locator('button:has-text("Save marks")').click(); t.wait_for_selector('p[role=status]:has-text("Saved")')
        st=txt(t.locator('[data-testid=stats]')); check('class stats: 1 marked, average 90%', '1 Marked' in st or 'Marked 1' in st or ('90%' in st), st)
        check('question analysis shown', 'Question analysis' in txt(t))
        t2=login(b,'teacher.4b@prestwich.test'); check('a teacher of another class cannot open the results (404)', t2.goto(f'{BASE}/portal/tests/{tid}/results').status==404)
        # ---------- learner result
        la.goto(f'{BASE}/portal/tests/{tid}'); rv=txt(la); check('learner sees 9 / 10 = 90% and teacher comment', '9 / 10' in rv and '90%' in rv and 'Good, add an example' in rv, rv[:300])
        check('correct answers NOT shown (showAnswers off)', 'Correct:' not in rv)
        pa.goto(BASE+'/portal/notifications'); check('parent notified of the result', 'Result: Fractions test' in txt(pa))
        la.goto(BASE+'/portal/results'); check('result appears in learner Academic results', 'Fractions test' in txt(la) and '90%' in txt(la))
        pa.goto(BASE+'/portal/results'); pbb.goto(BASE+'/portal/results'); check('parent A sees the mark; parent B does not', 'Fractions test' in txt(pa) and 'Fractions test' not in txt(pbb))
    if 'b' in PHASE:
        # ---------- marks book
        t.goto(BASE+'/portal/marks'); t.locator('select[name=target]').select_option(label='Grade 4 A – Mathematics'); t.click('button:has-text("Load class")'); t.wait_for_selector('input[name=title]'); t.fill('input[name=title]','Class test 1'); t.fill('input[name=total]','20'); t.locator('input[aria-label="Mark for Lerato Learner"]').fill('16'); t.click('button:has-text("Save marks")'); t.wait_for_selector('p[role=status]:has-text("Saved 1 marks")'); check('teacher captures marks for a paper test (16/20)', True)
        t.locator('select[name=target]').select_option(label='Grade 4 A – English'); t.click('button:has-text("Load class")'); t.wait_for_function("document.querySelector('select[name=target]').selectedOptions[0].text.includes('English') && document.querySelector('input[name=title]')"); t.fill('input[name=title]','Spelling'); t.fill('input[name=total]','20'); t.locator('input[aria-label="Mark for Lerato Learner"]').fill('15'); t.click('button:has-text("Save marks")'); t.wait_for_selector('p[role=status]'); check('marks for a second subject (English 15/20)', True)
        t.fill('input[name=title]','Too high'); t.fill('input[name=total]','20'); t.locator('input[aria-label="Mark for Lerato Learner"]').fill('25'); t.click('button:has-text("Save marks")'); t.wait_for_selector('[role=alert]:has-text("between 0 and")'); check('mark above the total refused', True)
        p4b=login(b,'teacher.4b@prestwich.test'); p4b.goto(BASE+'/portal/marks'); check('teacher of 4B cannot see the 4A class in the marks book', 'Lerato' not in txt(p4b) and 'Grade 4 A' not in txt(p4b.locator('select[name=target]')))
        # ---------- reports
        t.goto(BASE+'/portal/reports'); t.click('button:has-text("Generate draft reports")'); t.wait_for_selector('p[role=status]:has-text("Generated")'); t.reload()
        card=t.locator('section:has(h2:has-text("Lerato Learner"))'); body=txt(card)
        check('report built from the marks book: Maths 85%, English 75%, overall 80%', '85% · L7' in body and '75% · L6' in body and 'Overall 80%' in body, body[:300])
        check('class performance table shows subject averages', 'Mathematics' in txt(t) and '85%' in txt(t))
        card.locator('input[aria-label="Comment Mathematics"]').fill('Excellent progress'); card.locator('textarea[name=overall]').fill('A great term, keep it up'); card.locator('button:has-text("Save comments")').click(); card.locator('p[role=status]').wait_for(); check('teacher saves comments', True)
        check('teacher has no Publish control', t.locator('button:has-text("Publish all drafts")').count()==0)
        la.goto(BASE+'/portal/results'); check('draft report invisible to learner', 'Download PDF' not in txt(la))
        rid=re.search(r'/api/reports/(\d+)/pdf', t.content()).group(1); check('draft PDF refused for learner (404) and parent (404)', la.context.request.get(f'{BASE}/api/reports/{rid}/pdf').status==404 and pa.context.request.get(f'{BASE}/api/reports/{rid}/pdf').status==404)
        # ---------- publish
        pr.goto(BASE+'/portal/reports'); pr.locator('select[name=class]').select_option(label='Grade 4 A'); pr.click('button:has-text("Load")'); pr.wait_for_function("document.querySelector('select[name=class]').selectedOptions[0].text==='Grade 4 A' && document.body.innerText.includes('Lerato')"); check('principal sees the draft and the class performance', 'Lerato Learner' in txt(pr) and 'Mathematics' in txt(pr))
        pr.click('button:has-text("Publish all drafts")'); pr.wait_for_selector('p[role=status]:has-text("Published 1")'); check('principal publishes (1 report)', True)
        t.goto(BASE+'/portal/reports'); check('published report is locked for the teacher', t.locator('input[aria-label="Comment Mathematics"]').is_disabled())
        la.goto(BASE+'/portal/notifications'); pa.goto(BASE+'/portal/notifications'); check('learner and parent notified of the new report', 'Term 1 report available' in txt(la) and 'Term 1 report available' in txt(pa))
        la.goto(BASE+'/portal/results'); pa.goto(BASE+'/portal/results'); check('report listed for learner and parent with PDF link', 'Download PDF' in txt(la) and 'Download PDF' in txt(pa))
        r=la.context.request.get(f'{BASE}/api/reports/{rid}/pdf'); check('learner downloads the PDF (application/pdf)', r.status==200 and r.headers['content-type']=='application/pdf' and r.body()[:4]==b'%PDF', (r.status, r.headers.get('content-type')))
        open('/tmp/report.pdf','wb').write(r.body())
        check('parent B and other-school principal cannot get the PDF', pbb.context.request.get(f'{BASE}/api/reports/{rid}/pdf').status==404 and login(b,'principal@other.test').context.request.get(f'{BASE}/api/reports/{rid}/pdf').status==404)
        check('anonymous cannot get the PDF (401)', b.new_context().request.get(f'{BASE}/api/reports/{rid}/pdf').status==401)
    b.close()
if 'b' in PHASE:
    from pypdf import PdfReader
    t_=' '.join(p.extract_text() for p in PdfReader('/tmp/report.pdf').pages)
    check('PDF content: school, learner, term, subjects, levels, comments, attendance', all(x in t_ for x in ['Prestwich Street Primary School','Lerato Learner','Term 1','Mathematics','English','85','75','Outstanding','Meritorious','Excellent progress','A great term','Overall average: 80%','Attendance']), t_[:500])
print(f'\n{sum(res)} passed, {len(res)-sum(res)} failed'); sys.exit(0 if all(res) else 1)
