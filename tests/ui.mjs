import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const url = process.env.UI_URL;
assert(url, 'Set UI_URL to the Vite server connected to a test data directory.');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
context.setDefaultTimeout(7000);
const errors = [];
const messages = [];
const requests = [];
context.on('page', (page) => {
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (log) => {
    if (log.type() === 'error' && !log.text().startsWith('Failed to load resource'))
      errors.push(log.text());
  });
  page.on('websocket', (ws) =>
    ws.on('framereceived', ({ payload }) => {
      if (String(payload).startsWith('MESSAGE')) messages.push(String(payload));
    }),
  );
});
context.on('request', (request) =>
  requests.push(request.method() + ' ' + new URL(request.url()).pathname),
);
const button = (page, name) => page.getByRole('button', { name, exact: true }).click();
const shown = (page, text) => page.getByText(text, { exact: true }).first().waitFor();
const dialog = (page, title) => page.locator('dialog h2').filter({ hasText: title }).waitFor();
const codeInput = (page) => page.getByLabel('Room code');
const nameInput = (page) => page.getByLabel('Your player name');

async function tab(width, height) {
  const page = await context.newPage();
  await page.setViewportSize({ width, height });
  await page.goto(url);
  await nameInput(page).waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function capture(page, name) {
  await page.screenshot({ path: 'test-results/' + name + '.png' });
  const overflow = await page
    .locator('.view, .table-wrap, .board, .overlay, .join')
    .evaluateAll((nodes) =>
      nodes.filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.className),
    );
  assert.deepEqual(overflow, [], name + ' horizontal overflow ' + overflow);
}

async function play(x, o, locations) {
  for (const [index, location] of locations.entries()) {
    const active = index % 2 ? o : x;
    const other = index % 2 ? x : o;
    await active.locator('.cell').nth(location).click();
    await other.locator('.cell.taken').nth(index).waitFor();
  }
}

async function rematch(first, second) {
  await button(first, 'PLAY AGAIN');
  await dialog(first, 'WAITING');
  await button(second, 'PLAY AGAIN');
  await first.locator('.cell:enabled').first().waitFor();
  assert.equal(await first.locator('.cell:enabled').count(), 9);
}

async function checkOfflineLanding() {
  const page = await tab(1366, 768);
  assert.equal(await page.locator('.landing select').count(), 0);
  assert(!requests.includes('GET /v1/rooms'));
  await page.route('**/v1/**', (route) => route.abort('connectionrefused'));
  await button(page, 'CREATE ROOM');
  const offline = 'Cannot reach the Spring Boot server. Check that it is running.';
  await shown(page, offline);
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [320, 480],
    [568, 320],
    [812, 375],
  ]) {
    await page.setViewportSize({ width, height });
    const fits = await page
      .locator('.landing')
      .evaluate(
        (view) => view.scrollHeight <= view.clientHeight && view.scrollWidth <= view.clientWidth,
      );
    assert(fits, 'Landing overflow at ' + width + 'x' + height);
  }
  await page.locator('#btn-history').click();
  await shown(page, offline);
  await page.locator('.history [role="status"]').waitFor({ state: 'hidden' });
  assert.equal(await page.getByText(offline, { exact: true }).count(), 1);
  await page.close();
  console.log('PASS offline landing, no scrolling and no duplicate history error');
}

try {
  await checkOfflineLanding();
  const host = await tab(1280, 800);
  await capture(host, 'desktop');
  const guest = await tab(390, 844);
  await nameInput(host).fill('Bad,Name');
  await button(host, 'SAVE');
  await host.getByText(/^400/).waitFor();
  await nameInput(host).fill('Alice');
  await nameInput(host).press('Enter');
  await shown(host, 'Player name saved.');
  const duplicateTab = context.waitForEvent('page');
  await host.evaluate(() => {
    window.open(location.href, '_blank');
  });
  const duplicate = await duplicateTab;
  await nameInput(duplicate).waitFor();
  assert.equal(await nameInput(duplicate).inputValue(), '');
  await duplicate.close();
  await button(host, 'CREATE ROOM');
  await dialog(host, 'LOBBY');
  const code = await host.locator('.code').innerText();
  assert.match(code, /^[A-F0-9]{8}$/);
  await button(host, 'COPY CODE');
  await shown(host, 'Room code copied');
  await capture(guest, 'phone');
  await codeInput(guest).fill('FFFFFFFF');
  await button(guest, 'JOIN');
  await guest.getByText(/^404/).waitFor();
  await nameInput(guest).fill('Ben');
  await codeInput(guest).fill(code.toLowerCase());
  await codeInput(guest).press('Enter');
  await shown(host, 'Your turn [X]');
  await shown(guest, 'Opponent’s turn [X]');
  assert.equal(await guest.locator('.cell:enabled').count(), 0);
  let watcher = await tab(812, 375);
  await capture(watcher, 'landscape');
  await codeInput(watcher).fill(code);
  await button(watcher, 'JOIN');
  await watcher
    .getByText(/already has two players/)
    .first()
    .waitFor();
  await button(watcher, 'WATCH');
  await watcher.locator('.board').waitFor();
  assert.equal(await watcher.locator('.cell:enabled').count(), 0);
  console.log('PASS registration, 400/404 feedback, copy, join, full room and spectator lock');
  await watcher.locator('.cell').first().dispatchEvent('pointerdown');
  await shown(watcher, 'You are watching this game');
  await play(host, guest, [0, 3]);
  await watcher.locator('.cell.taken').nth(1).waitFor();
  await watcher.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.animationName === 'stamp')
        .map((a) => a.finished),
    ),
  );
  await capture(watcher, 'watch');
  await capture(guest, 'board');
  await capture(host, 'desktop-board');
  await host.reload();
  await shown(host, 'Your turn [X]');
  assert.equal(await host.locator('.cell.taken').count(), 2);
  await watcher.close();
  watcher = await tab(320, 568);
  await button(watcher, 'KEEP WATCHING ' + code);
  await watcher.locator('.cell.taken').nth(1).waitFor();
  await play(host, guest, [1, 4, 2]);
  await dialog(host, 'YOU WIN');
  await dialog(guest, 'YOU LOST');
  await dialog(watcher, 'X WINS');
  assert.equal(await host.locator('.cell.win').count(), 3);
  await capture(watcher, 'small-result');
  await rematch(guest, host);
  await shown(watcher, 'A new round started');
  await play(guest, host, [0, 3, 1, 4, 8, 5]);
  await dialog(host, 'YOU WIN');
  await dialog(watcher, 'O WINS');
  await rematch(host, guest);
  await play(host, guest, [0, 1, 2, 4, 3, 5, 7, 6, 8]);
  await dialog(host, 'DRAW');
  await dialog(watcher, 'DRAW');
  await button(watcher.locator('dialog'), 'STOP WATCHING');
  await button(watcher, 'YES, QUIT');
  await nameInput(watcher).waitFor();
  await button(host.locator('dialog'), 'QUIT');
  await button(host, 'KEEP PLAYING');
  await dialog(host, 'DRAW');
  await button(host.locator('dialog'), 'QUIT');
  await button(host, 'YES, QUIT');
  await dialog(host, 'YOU QUIT');
  await dialog(guest, 'OPPONENT LEFT');
  assert.match(await host.locator('.final-score').innerText(), /YOU 2 - 0 OPP\s+DRAWS 1/);
  assert.equal(requests.filter((path) => path === 'POST /v1/game/save').length, 20);
  for (const topic of ['/topic/rooms', '/topic/games/'])
    assert(
      messages.some((frame) => frame.includes(topic)),
      topic,
    );
  console.log(
    'PASS X win, O win, draw, 20 saves, reload, resume, rematch, score, quit and STOMP events',
  );
  await button(guest, 'BACK TO HOME');
  await guest.getByRole('link', { name: /history/i }).click();
  await guest.locator('tbody tr').nth(2).waitFor();
  await capture(guest, 'history');
  const players = guest.getByLabel('Player', { exact: true });
  const mine = await players.inputValue();
  const other = await players.locator('option').nth(1).getAttribute('value');
  await players.selectOption(other);
  await guest
    .locator('h2')
    .filter({ hasText: /’S GAMES/ })
    .waitFor();
  await players.selectOption(mine);
  await guest.locator('tbody tr').nth(2).waitFor();
  await guest.getByRole('button', { name: 'VIEW', exact: true }).first().click();
  await guest.locator('.outcome').filter({ hasText: 'DRAW' }).waitFor();
  await capture(guest, 'moves');
  const cells = [];
  for (let i = 0; i < 3; i++) {
    if (i) await button(guest, 'NEXT ›');
    cells.push(...(await guest.locator('tbody td:nth-child(3)').allInnerTexts()));
  }
  assert.equal(cells.join(''), '012435768');
  await button(guest, '‹ PREV');
  await button(guest, 'BACK TO GAMES');
  await guest.getByRole('button', { name: 'VIEW', exact: true }).last().click();
  await button(guest, 'REPLAY');
  await guest.locator('.replay-cell.win').first().waitFor({ timeout: 12000 });
  assert.equal(await guest.locator('.replay-cell svg').count(), 5);
  await button(guest, 'BACK TO GAMES');
  await button(guest, 'BY ROOM');
  await guest.locator('.history-summary').filter({ hasText: 'ROOMS' }).waitFor();
  const roomRow = guest.locator('tbody tr', { hasText: code });
  while (!(await roomRow.count())) {
    await button(guest, 'NEXT ›');
  }
  await button(roomRow, 'VIEW ROOM');
  await guest.locator('tbody tr').nth(2).waitFor();
  await button(guest, 'BACK TO ROOMS');
  await button(guest, 'HOME');
  await guest.route('**/v1/player/*/games', (route) =>
    route.fulfill({ status: 500, json: { msg: 'Test error' } }),
  );
  await guest.getByRole('link', { name: /history/i }).click();
  await shown(guest, '500 — Test error');
  assert(requests.some((path) => /^GET \/v1\/game\//.test(path)));
  await button(watcher, 'CREATE ROOM');
  await dialog(watcher, 'LOBBY');
  const reconnect = await watcher.locator('.code').innerText();
  await watcher.close();
  watcher = await tab(320, 568);
  await button(watcher, 'RECONNECT ' + reconnect);
  await dialog(watcher, 'LOBBY');
  await button(watcher.locator('dialog'), 'CANCEL');
  await nameInput(watcher).waitFor();
  await capture(watcher, 'small-lobby');
  console.log('PASS player reconnect and cancel');
  assert.deepEqual(errors, []);
  console.log('PASS history, pagination, move order, replay, room groups and simulated 500');
} catch (error) {
  for (const [i, page] of context.pages().entries()) {
    console.error(await page.locator('body').innerText());
    await page.screenshot({ path: 'test-results/failure-' + i + '.png' });
  }
  console.error(errors);
  throw error;
} finally {
  await browser.close();
}
