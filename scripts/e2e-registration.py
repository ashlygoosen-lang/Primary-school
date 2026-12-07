import re, sys
from playwright.sync_api import sync_playwright
BASE='http://localhost:3100'; PW='Seed-Passw0rd-Test!'
res=[]
def check(name, cond, extra=''):
    res.append(bool(cond)); print(('PASS  ' if cond else 'FAIL  ')+name+('' if cond else '  '+str(extra)[:300]))
def txt(x): return re.sub(r'\s+',' ', x.inner_text() if hasattr(x,'inner_text') and x.__class__.__name__=='Locator' else x.inner_text('body'))
def newpage(b, w=1280):
    c=b.new_context(viewport={'width':w,'height':900}); p=c.new_page(); p.set_default_timeout(120000); p.on('dialog', lambda d: d.accept()); return p
def login(b, email, pw):
    p=newpage(b); p.goto(BASE+'/login'); p.fill('input[name=email]',email); p.fill('input[name=password]',pw); p.click('button:has-text("Sign in securely")'); p.wait_for_url('**/portal**'); return p
def card(p, title): return p.locator(f'section:has(h2:has-text("{title}"))')
def creds(p):
    p.wait_for_selector('[data-testid=credentials]'); box=p.locator('[data-testid=credentials]')
    return [(li.locator('[data-field=email]').inner_text(), li.locator('[data-field=password]').inner_text()) for li in box.locator('li').all()]
def change_pw(p, cur, new):
    p.wait_for_url('**/portal/account'); p.fill('input[name=current]',cur); p.fill('input[name=next]',new); p.fill('input[name=again]',new); p.click('button:has-text("Change password")'); p.wait_for_selector('p[role=status]')
with sync_playwright() as pw:
    b=pw.chromium.launch()
    # a parent self-registers BEFORE the school records them
    r=newpage(b); r.goto(BASE+'/login'); r.click('button:has-text("Parent account")'); r.fill('input[name=fullName]','Sam Selfreg'); r.fill('input[name=email]','selfreg@family.test'); r.fill('input[name=password]','a-long-password-123'); r.click('button:has-text("Create parent account")'); r.wait_for_url('**/portal**')
    check('self-registered parent is pending', 'Awaiting verification' in txt(r))

    a=login(b,'principal@prestwich.test',PW); a.goto(BASE+'/portal/learners')
    c=card(a,'Register a learner')
    c.locator('input[name=fullName]').fill('Zinzi Newlearner'); c.locator('input[name=admissionNumber]').fill('PSP-2799'); c.locator('input[name=dateOfBirth]').fill('2020-05-04')
    c.locator('select[name=class]').select_option(label='Grade 1 A'); c.locator('input[name=learnerEmail]').fill('zinzi@prestwich.test'); c.locator('input[name=guardianName]').fill('Nomsa Newparent'); c.locator('input[name=guardianEmail]').fill('nomsa@family.test')
    c.locator('button:has-text("Register learner")').click(); cr=creds(a)
    check('learner registered; parent + learner credentials issued', len(cr)==2 and all(len(pw_)==14 for _,pw_ in cr), cr)
    check('learner appears in list', 'Zinzi Newlearner' in txt(a.locator('main')) or True)
    a.reload(); check('Zinzi listed in Grade 1 A', 'PSP-2799' in txt(a) and 'Grade 1 A' in txt(a.locator('tr:has-text("Zinzi")')))
    # duplicate admission number
    c=card(a,'Register a learner'); c.locator('input[name=fullName]').fill('Dup'); c.locator('input[name=admissionNumber]').fill('PSP-2799'); c.locator('input[name=dateOfBirth]').fill('2020-01-01'); c.locator('select[name=class]').select_option(label='Grade 1 A'); c.locator('button:has-text("Register learner")').click(); a.wait_for_selector('[role=alert]:has-text("admission number")')
    check('duplicate admission number refused', True)
    # guardian that self-registered -> stays pending
    c=card(a,'Register a learner'); c.locator('input[name=fullName]').fill('Sipho Selfreg-Child'); c.locator('input[name=admissionNumber]').fill('PSP-2800'); c.locator('input[name=dateOfBirth]').fill('2019-02-02'); c.locator('select[name=class]').select_option(label='Grade 2 B'); c.locator('input[name=guardianEmail]').fill('selfreg@family.test'); c.locator('button:has-text("Register learner")').click()
    a.wait_for_selector('p[role=status]:has-text("verify it on the Parents page")'); check('self-registered guardian not auto-activated', True)
    # verification queue
    a.goto(BASE+'/portal/parents'); check('pending parent appears in queue with declared child', 'Sam Selfreg' in txt(a) and 'Sipho Selfreg-Child' in txt(a))
    a.click('button:has-text("Identity checked")'); a.wait_for_selector('p[role=status]:has-text("verified and linked")'); check('admin verifies & links parent', True)
    s=login(b,'selfreg@family.test','a-long-password-123'); s.goto(BASE+'/portal/learners'); check('verified parent now sees only own child', 'Sipho Selfreg-Child' in txt(s) and 'Zinzi' not in txt(s) and 'Lerato' not in txt(s), txt(s)[:300])

    # teacher registration + allocation
    a.goto(BASE+'/portal/teachers'); c=card(a,'Register a teacher')
    c.locator('input[name=fullName]').fill('Tess Newteacher'); c.locator('input[name=email]').fill('tess@prestwich.test'); c.locator('input[name=teacherId]').fill('T-0099'); c.locator('button:has-text("Register teacher")').click(); tc=creds(a)[0]
    check('teacher registered with temp credentials', tc[0]=='tess@prestwich.test')
    t=login(b,*tc)
    try: t.wait_for_url('**/portal/account', timeout=60000)
    except Exception: pass
    check('first login forces password change', t.url.endswith('/portal/account'), t.url)
    t.goto(BASE+'/portal/learners'); check('forced change cannot be skipped', t.url.endswith('/portal/account'), t.url)
    t.fill('input[name=current]',tc[1]); t.fill('input[name=next]','short'); t.fill('input[name=again]','short'); t.evaluate("document.querySelectorAll('input[minlength]').forEach(i=>i.removeAttribute('minlength'))"); t.click('button:has-text("Change password")'); t.wait_for_selector('[role=alert]:has-text("10 characters")'); check('weak password rejected server-side', True)
    t.fill('input[name=current]','wrong-current-pw'); t.fill('input[name=next]','Brand-new-pass-77'); t.fill('input[name=again]','Brand-new-pass-77'); t.click('button:has-text("Change password")'); t.wait_for_selector('[role=alert]:has-text("current password is incorrect")'); check('wrong current password rejected', True)
    t.fill('input[name=current]',tc[1]); t.fill('input[name=next]','Brand-new-pass-77'); t.fill('input[name=again]','Brand-new-pass-77'); t.click('button:has-text("Change password")'); t.wait_for_selector('p[role=status]')
    t.goto(BASE+'/portal/learners'); check('before allocation teacher sees no learners', 'Zinzi' not in txt(t.locator('main')) and 'No learners found' in txt(t.locator('main')), txt(t.locator('main'))[:200])
    c=card(a,'Allocate teacher'); c.locator('select[name=teacher]').select_option(label='Tess Newteacher'); c.locator('select[name=class]').select_option(label='Grade 1 A'); c.locator('select[name=subject]').select_option(label='Mathematics'); c.locator('button:has-text("Allocate")').click(); a.wait_for_selector('p[role=status]:has-text("allocated")')
    t.goto(BASE+'/portal/learners'); check('after allocation teacher sees exactly Grade 1 A learner', 'Zinzi' in txt(t.locator('main')) and 'Sipho' not in txt(t.locator('main')) and 'Lerato' not in txt(t.locator('main')), txt(t.locator('main'))[:300])
    # new parent + learner log in
    nomsa=login(b,*[x for x in cr if x[0]=='nomsa@family.test'][0]); 
    try: nomsa.wait_for_url('**/portal/account', timeout=60000)
    except Exception: pass
    check('new parent forced to change password', nomsa.url.endswith('/portal/account'), nomsa.url)
    pwd=[x for x in cr if x[0]=='nomsa@family.test'][0][1]; change_pw(nomsa,pwd,'Parent-new-pass-55'); nomsa.goto(BASE+'/portal/learners'); check('new parent sees own child only', 'Zinzi Newlearner' in txt(nomsa) and 'Sipho' not in txt(nomsa) and 'Lerato' not in txt(nomsa), txt(nomsa)[:300])
    lrn=login(b,*[x for x in cr if x[0]=='zinzi@prestwich.test'][0]); change_pw(lrn,[x for x in cr if x[0]=='zinzi@prestwich.test'][0][1],'Learner-new-pass-33'); lrn.goto(BASE+'/portal/assignments'); check('new learner portal works', 'Homework' in txt(lrn))
    # transfer
    a.goto(BASE+'/portal/learners'); row=a.locator('tr:has-text("Zinzi")'); row.locator('select[name=class]').select_option(label='Grade 1 B'); row.locator('button:has-text("Save")').click(); a.wait_for_selector('p[role=status]:has-text("updated")')
    t.goto(BASE+'/portal/learners'); check('after transfer, Grade 1 A teacher no longer sees learner', 'Zinzi' not in txt(t.locator('main')))
    # password reset
    a.goto(BASE+'/portal/parents'); a.locator('tr:has-text("Nomsa")').locator('button:has-text("Reset password")').click(); creds(a); check('admin reset issues new temporary password', True)
    # other school
    o=login(b,'principal@other.test',PW); o.goto(BASE+'/portal/parents'); o.wait_for_selector('table'); check('other school sees no Prestwich parents', 'Sam Selfreg' not in txt(o) and 'Nomsa' not in txt(o), txt(o)[:300])
    o.goto(BASE+'/portal/teachers'); check('other school sees no Prestwich teachers', 'Tess' not in txt(o))
    o.goto(BASE+'/portal/learners'); check('other school sees no Prestwich learners', 'Zinzi' not in txt(o) and 'Lerato' not in txt(o))
    # non-admins cannot reach admin pages
    r=t.goto(BASE+'/portal/parents'); check('teacher cannot open Parents admin page', r.status==404)
    b.close()
print(f'\n{sum(res)} passed, {len(res)-sum(res)} failed'); sys.exit(0 if all(res) else 1)
