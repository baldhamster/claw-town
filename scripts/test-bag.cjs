const { chromium } = require('playwright-core'),
  assert = require('assert');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  let w = +process.argv[2] || 390;
  const p = await b.newPage({
    viewport: { width: w, height: w === 390 ? 844 : 800 },
    reducedMotion: w === 390 ? 'no-preference' : 'reduce',
  });
  const errors = [];
  p.setDefaultTimeout(10000);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (e) => {
    if (e.type() === 'warning') console.log(e.text().slice(0, 100));
  });
  await p.route('http://127.0.0.1:8086/**', (r) =>
    r
      .fulfill({
        path:
          require('node:path').resolve(__dirname, '..') +
          (new URL(r.request().url()).pathname === '/'
            ? '/index.html'
            : decodeURIComponent(new URL(r.request().url()).pathname)),
      })
      .catch(() => r.abort()),
  );
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const sleep = (ms) => p.waitForTimeout(ms),
    click = async (s) => {
      await p.locator(s).first().click();
      await sleep(165);
    };
  const snap = async (s) =>
    process.env.TOUR_SCREENSHOTS &&
    p.screenshot({ path: require('node:path').join(process.env.TOUR_SCREENSHOTS, s + w + '.png') });
  try {
    await p.goto('http://127.0.0.1:8086/', { timeout: 20000 });
    await click('#dailyBannerDismiss');
    const profile=()=>p.evaluate(()=>JSON.stringify(ClawTown.game.state));
    await p.evaluate(()=>{
      const s=ClawTown.game.state;
      s.coins=123456; s.tickets=3;
      s.vouchers={furniture_voucher:2,title_voucher:{amount:1},doll_voucher:1};
      s.workshop={stock:Object.fromEntries(Object.keys(WorkshopData.names).map(k=>[k,2])),
        plans:Object.fromEntries([...WorkshopCore.plans.keys()].slice(0,5).map(k=>[k,1]))};
      s.garden={seeds:{}};
    });
    const before=await profile();
    await snap('room');
    await click('#bagOpen');
    await snap('bag');
    assert(await p.locator('.bag-grid button').count()>16);
    assert(await p.evaluate(()=>[...document.querySelectorAll('#bagSheet img')].every(i=>i.naturalWidth)));
    await click('[data-group=seeds]');
    await p.waitForSelector('.bag-empty');
    await click("[data-group=plans]");
    assert(await p.locator(".plan-slot").count()>1);
    await click('[data-group=money]');
    await click('.bag-grid button');
    assert((await p.innerText('#bagSheet section')).includes('123,456'));
    await click('#bagSheet section button');
    await click('.bag-close');
    assert.strictEqual(await profile(),before);
    await p.evaluate(()=>ClawTown.game.state.coins=7);
    await p.evaluate(()=>ClawTown.game.state.garden.seeds[1]=3);
    await click('#bagOpen');
    assert.equal(await p.locator('.bag-grid b').first().innerText(),'7');
    await click('[data-group=seeds]');
    assert.equal(await p.innerText('.bag-grid b'),'3');
    await p.keyboard.press('Escape');
    await click('#bagOpen');
    await p.mouse.click(1,1);
    await click('#bagOpen');
    await click('.bag-grid button');
    await click('#bagSheet section button + button');
    assert(!await p.isVisible('#bagSheet'));
    await p.waitForSelector("#screen-lobby");
    assert.deepStrictEqual(errors,[]);
    console.log('OK',w);
  } finally {await b.close()}
})()
