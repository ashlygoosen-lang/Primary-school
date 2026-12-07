import re, sys
from playwright.sync_api import sync_playwright
BASE='http://localhost:3100'; PW='Seed-Passw0rd-Test!'
res=[]
def check(name, cond, extra=''):
    res.append(cond); print(('PASS  ' if cond else 'FAIL  ')+name+('' if cond else '  '+str(extra)[:200]))
def body(pg):
    return re.sub(r'\s+',' ', pg.inner_text() if hasattr(pg,'inner_text') and pg.__class__.__name__=='Locator' else pg.inner_text('body'))
def login(b, email):
    ctx=b.new_context(viewport={'width':1280,'height':900}); pg=ctx.new_page(); pg.set_default_timeout(120000)
    pg.goto(BASE+'/login'); pg.fill('input[name=email]',email); pg.fill('input[name=password]',PW)
    pg.click('button:has-text("Sign in securely")'); pg.wait_for_url('**/portal**'); return ctx,pg
with sync_playwright() as p:
    b=p.chromium.launch()
    # bad password
    ctx=b.new_context(); pg=ctx.new_page(); pg.set_default_timeout(120000); pg.goto(BASE+'/login'); pg.fill('input[name=email]','teacher.4a@prestwich.test'); pg.fill('input[name=password]','wrong-password'); pg.click('button:has-text("Sign in securely")'); pg.wait_for_selector('text=incorrect')
    check('wrong password rejected with message', 'incorrect' in body(pg)); ctx.close()
    # unauthenticated portal
    ctx=b.new_context(); pg=ctx.new_page(); pg.set_default_timeout(120000); pg.goto(BASE+'/portal'); pg.wait_for_url('**/login'); check('portal redirects anonymous to /login', True); ctx.close()

    # teacher sets & publishes homework
    tctx,t=login(b,'teacher.4a@prestwich.test')
    check('teacher dashboard shows live KPIs', 'My learners' in body(t))
    t.goto(BASE+'/portal/assignments'); t.fill('input[name=title]','Times tables quiz'); t.fill('textarea[name=instructions]','Do the 7 and 8 times tables'); t.fill('input[name=dueDate]','2027-03-01T12:00'); t.check('input[name=publish]'); t.click('button:has-text("Save")')
    t.wait_for_selector('p[role=status]'); check('teacher publishes homework', 'Published' in body(t) and 'Times tables quiz' in body(t), body(t)[:300])
    # attendance: mark learner absent
    t.goto(BASE+'/portal/attendance'); check('teacher sees only own class in register', 'Lerato Learner' in body(t) and 'Lwazi' not in body(t))
    t.check('input[name^=status-][value=absent]'); t.click('button:has-text("Save register")'); t.wait_for_selector('p[role=status]'); check('attendance register saved', 'Register saved for 1' in body(t), body(t)[:300])

    # learner submits
    lctx,l=login(b,'learner.a@prestwich.test')
    l.goto(BASE+'/portal/assignments'); check('learner sees new homework', 'Times tables quiz' in body(l))
    row=l.locator('tr:has-text("Times tables quiz")'); row.locator('textarea').fill('7x8=56'); row.locator('button:has-text("Submit")').click(); l.wait_for_selector('p[role=status]')
    check('learner submits work', 'Work submitted' in body(l)); check('status shows Submitted', 'Submitted' in body(l.locator('tr:has-text("Times tables quiz")')))
    # teacher marks
    t.goto(BASE+'/portal/assignments'); check('submission appears in to-mark list', 'To mark' in body(t))
    t.locator('form:has(input[name=mark])').first.locator('input[name=mark]').fill('8'); t.locator('form:has(input[name=mark])').first.locator('input[name=feedback]').fill('Great effort'); t.locator('button:has-text("Save mark")').first.click(); t.wait_for_selector('p[role=status]'); check('teacher marks submission', 'Marked' in body(t))
    l.goto(BASE+'/portal/assignments'); lb=body(l.locator('tr:has-text("Times tables quiz")')); check('learner sees mark + feedback', '8 / 10' in lb and 'Great effort' in lb, lb)

    # parent A
    pctx,pa=login(b,'parent.a@family.test')
    pa.goto(BASE+'/portal/notifications'); nb=body(pa)
    check('parent notified: new homework', 'New homework: Times tables quiz' in nb); check('parent notified: absence', 'Lerato Learner was marked absent' in nb); check('parent notified: marked', 'Assignment marked' in nb)
    pa.goto(BASE+'/portal/attendance'); check('parent sees child absence', 'absent' in body(pa))
    pa.screenshot(path='/tmp/parent_attendance.png')
    # parent B isolation
    bctx,pb=login(b,'parent.b@family.test'); pb.goto(BASE+'/portal/assignments'); pb.goto(BASE+'/portal/notifications')
    check('parent B sees none of parent A data', 'Lerato' not in body(pb) and 'Times tables' not in body(pb))
    pb.goto(BASE+'/portal/attendance'); check('parent B attendance isolated', 'Lerato' not in body(pb))
    for path in ['/portal/schools','/portal/audit']:
        r=pb.goto(BASE+path); check(f'parent B blocked from {path}', r.status==404)

    # self-registration -> pending
    rctx=b.new_context(); r=rctx.new_page(); r.set_default_timeout(120000); r.goto(BASE+'/login'); r.click('button:has-text("Parent account")')
    r.fill('input[name=fullName]','New Parent Person'); r.fill('input[name=email]','newparent@family.test'); r.fill('input[name=password]','a-long-password-123'); r.click('button:has-text("Create parent account")'); r.wait_for_url('**/portal**')
    check('self-registered parent lands on "Awaiting verification"', 'Awaiting verification' in body(r))
    r.goto(BASE+'/portal/learners'); check('unverified parent sees no learner data', r.url.endswith('/portal/learners') is False or 'Lerato' not in body(r) or r.locator('text=Awaiting verification').count()>0)

    # principal + mobile view
    mctx=b.new_context(viewport={'width':390,'height':844}); m=mctx.new_page(); m.set_default_timeout(120000); m.goto(BASE+'/login'); m.fill('input[name=email]','principal@prestwich.test'); m.fill('input[name=password]',PW); m.click('button:has-text("Sign in securely")'); m.wait_for_url('**/portal**')
    m.goto(BASE+'/portal/grades-classes'); overflow=m.evaluate('document.documentElement.scrollWidth - window.innerWidth'); check('mobile (390px): no horizontal page overflow', overflow<=1, overflow); m.screenshot(path='/tmp/mobile_classes.png')
    m.goto(BASE+'/portal/audit'); check('principal sees audit log of own school', 'assignments' in body(m)); 
    b.close()
print(f'\n{sum(res)} passed, {len(res)-sum(res)} failed'); sys.exit(0 if all(res) else 1)
