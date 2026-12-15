const assert = require('node:assert/strict');

async function booking(page) {
  const grid = page.locator('#grid .ticket');
  await page.click('[data-cat=music]');
  assert.equal(await page.locator('#chips [aria-pressed=true]').innerText().then(t=>t.toLowerCase()),'music');
  await page.click('[data-cat=all]');
  await page.selectOption('#sort','az');
  const titles = await page.locator('#grid .ticket__open').allTextContents();
  assert.deepEqual(titles,[...titles].sort((a,b)=>a.localeCompare(b)));
  await page.fill('#q','open mic');
  assert.equal(await grid.count(),1);
  await page.click('#themeBtn');
  const theme = await page.locator('html').getAttribute('data-theme');
  async function register() {
    await page.locator('#grid [data-open="open-mic-chai"]').first().press('Enter');
    await page.locator("#eventDialog[open] [data-go=form]").click();
    await page.click('#regForm button');
    assert.equal(await page.getAttribute('#f-name','aria-invalid'),'true');
    await page.fill('#f-name','Test Guest');
    await page.fill('#f-email','Guest@example.org');
    await page.fill('#f-phone','9000000000');
    await page.check('#f-id');
    await page.click('#regForm button');
  }
  await register();
  await page.waitForSelector('.pass__id');
  assert(!await page.evaluate(()=>localStorage.getItem('ao.regs').includes('9000000000')));
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!location.hash.includes("event=") && !document.querySelector("dialog[open]"));
  await page.reload({waitUntil:"domcontentloaded"});
  assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
  assert.equal(await page.textContent('#ticketCount'),'1');
  const seat = page.locator('#grid .ticket').filter({hasText:'Open Mic'}).locator('.ticket__seats');
  assert.match(await seat.innerText(),/27/);
  await register();
  assert.match(await page.innerText('#e-email'),/already/);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!location.hash.includes("event=") && !document.querySelector("dialog[open]"));
  await page.click('#ticketsBtn');
  await page.click('[data-cancel]');
  await page.click('[data-cancel]');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!location.hash.includes("event=") && !document.querySelector("dialog[open]"));
  assert.equal(await page.textContent('#ticketCount'),'0');
  assert.match(await seat.innerText(),/28/);
  await page.evaluate(()=>localStorage.setItem('ao.regs','{}'));
  await page.reload({waitUntil:"domcontentloaded"});
  assert.equal(await page.textContent('#ticketCount'),'0');
}
module.exports = booking;
if (require.main === module) (async () => {
  const browser = await require('playwright').chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:8000');
    await booking(page);
  } finally { await browser.close(); }
})();
