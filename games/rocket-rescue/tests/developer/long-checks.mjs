// Only for Lessons 5 and 6, run by long-play.mjs: what is new there, and the look through all 600 questions of the unit.
export default async ({ check, open, show, set, send, right, puzzle, state, total, byId, solved, quiet, whole, fits, has, answer, assert, words, C, unit, at }) => {
  /* No "[object", "undefined", "NaN" or unfilled place, before the answer and after it, in all 600 questions of the unit */
  for (const lang of ['ko', 'en']) for (let block = 0; block < 6; block++) await check(`no unfilled words ${lang}, Lesson ${block + 1}, 100 questions`, async () => {
    const p = await open({ lang, reduced: true });
    for (const q of unit.questions.slice(block * 100, block * 100 + 100)) {
      await show(p, q.id);
      await whole(p, q.id);
      if (C.dials(q.castle)) for (let s = 0; s < C.goals(q.castle).length; s++) { await right(p, 'pad'); await whole(p, q.id); } else await answer(p, q, q.answer);
      await solved(p, q, lang, false);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

  await check('finding the mistake: all 12 open with the throws made already; sending them again without a look costs nothing', async () => {
    const p = await open();
    for (const q of unit.questions.filter(q => q.castle.kind === 'fix')) {
      const { a, b, x, y } = q.castle, m = C.math(q.castle), lever = p.locator('button.lever');
      await show(p, q.id);
      assert.equal(await total(p), `${x}번`);
      await has(p, words.ko.castleFixStart.replace('{x}', x).replace('{y}', y), q.id);
      const card = [...C.numbers(await p.locator('.cs-compare').innerText())];
      assert.deepEqual(card, [a, x, b * x, y], q.id);
      assert.equal(await p.evaluate(() => document.querySelector('.cs-stage').dataset.part), 'some', 'some ice is gone');
      await lever.click({ force: true });
      assert.equal(await p.locator('#levertip').innerText(), words.ko.castleFixSame);
      assert.equal((await state(p)).attempt, 0);
      await set(p, x); await send(p);
      await has(p, words.ko.castleD36, q.id);
      await right(p);
      await set(p, y, 'pad'); await send(p);
      await has(p, words.ko.castleD37, q.id);
      await set(p, m.r); await send(p);
      await solved(p, q, 'ko');
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

  await check('cards: the clouds stay until the end and look the same whether ice is left or not; no closer look, no bars', async () => {
    const p = await open(), looks = [];
    for (const q of unit.questions.filter(q => q.castle.kind === 'cards')) {
      const m = C.math(q.castle);
      await show(p, q.id);
      const stage = () => p.locator('.cs-stage').innerText();
      assert.equal(C.numbers(await stage()).join(''), q.castle.cards.join(''), q.id + ' only the cards');
      await set(p, m.q + 1); await send(p);
      assert.equal(await p.locator('.cs-compare, .cs-closer').count(), 0);
      await set(p, m.q); await send(p);
      await quiet(p, q, [m.q + 1]);
      assert.deepEqual([...C.numbers(await stage())], [m.q], q.id);
      assert.equal(await p.locator('.cs-compare, .cs-closer').count(), 0);
      looks.push(await p.evaluate(() => { const s = document.querySelector('.cs-stage').getBoundingClientRect(), at = e => { const r = document.querySelector(e).getBoundingClientRect(); return [r.left - s.left, s.bottom - r.bottom, r.width].map(Math.round).join(); }; return [at('.cs-clouds'), at('.cs-alien.front'), document.querySelector('.cs-stage').dataset.part, document.querySelector('.cs-task').textContent].join(' '); }));
      await set(p, m.r); await send(p);
      await solved(p, q, 'ko');
      assert.deepEqual((await p.locator('.cs-row-cards .cs-tile').allInnerTexts()).join(''), `${m.a}${m.b}`, q.id);
    }
    assert.equal(new Set(looks).size, 1, [...new Set(looks)].join(' | '));
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

  await check('pictures after the answer: one wide slice for each ten throws, thin ones for the ones, all to scale; the written division is right', async () => {
    const p = await open({ size: [390, 844], reduced: true });
    for (const q of unit.questions.slice(400).filter(q => ['quot', 'only', 'rest', 'two', 'fix', 'cards'].includes(q.castle.kind)).filter((q, i) => i % 3 === 0)) {
      const m = C.math(q.castle);
      await show(p, q.id);
      for (let s = 0; s < C.goals(q.castle).length; s++) await right(p, 'pad');
      const see = await p.evaluate(() => {
        const t = document.querySelector('.cs-pic .cs-track.cuts'), w = l => [...t.querySelectorAll(l)].map(e => e.getBoundingClientRect().width / t.getBoundingClientRect().width);
        return { slices: t && { ten: w('i.ten'), one: w('i.one'), rest: w('i.rest') }, long: [...document.querySelectorAll('.cs-long b')].map(e => Number(e.textContent)) };
      });
      const ten = C.tens(m.q), one = C.ones(m.q);
      if (see.slices) {
        assert.deepEqual([see.slices.ten.length, see.slices.one.length], [ten / 10, one], q.id);
        see.slices.ten.forEach(v => assert.ok(Math.abs(v - 10 * m.b / m.a) < .012, `${q.id} ${v}`));
        see.slices.one.forEach(v => assert.ok(Math.abs(v - m.b / m.a) < .012, `${q.id} ${v}`));
      }
      assert.deepEqual(see.long, [m.q, m.a, ...(ten ? [m.b * ten, ...(one ? [m.a - m.b * ten] : [])] : []), ...(one ? [m.b * one] : []), m.r], q.id);
    }
    await p.context().close();
  });

  await check('roads and lakes: the first two and the last two with their numbers, a broken middle, the number of gaps; a road has two ends, a lake is a ring', async () => {
    const p = await open({ size: [390, 844], reduced: true });
    for (const q of unit.questions.filter(q => ['road', 'lake'].includes(q.castle.kind))) {
      const c = q.castle, y = C.answer(c);
      await show(p, q.id);
      await answer(p, q, q.answer);
      const see = await p.evaluate(() => ({ num: [...document.querySelectorAll('.cs-place .num')].map(e => Number(e.textContent)).sort((a, b) => a - b), words: [...document.querySelectorAll('.cs-place .sm')].map(e => e.textContent), broken: document.querySelectorAll('.sp-dot').length || document.querySelectorAll('.sp-ring.dots').length, gaps: document.querySelector('.cs-pic .cs-step.main').textContent }));
      assert.deepEqual(see.num, [1, 2, y - 1, y], q.id);
      assert.ok(see.broken, q.id);
      assert.equal(see.gaps, `간격 ${c.a / c.b}군데`);
      assert.deepEqual(see.words.filter(w => !/ m$/.test(w)), c.kind === 'road' ? ['처음', '끝'] : ['처음 = 끝'], q.id);
      assert.deepEqual(see.words.filter(w => / m$/.test(w)), [`${c.b} m`, `${c.b} m`], q.id);
    }
    await p.context().close();
  });

  await check('baskets: one for each ten throws in the air', async () => {
    const p = await open({ size: [390, 844], speed: 1 });
    for (const n of ['L5-049', 'L5-007', 'L6-096']) {
      const q = byId(at(n)), m = C.math(q.castle);
      await show(p, q.id);
      await set(p, m.q);
      await p.locator('button.lever').click();
      await p.waitForTimeout(150);
      assert.equal(await p.locator('.cs-air .cs-basket').count(), C.tens(m.q) / 10, n);
      await p.waitForFunction(() => !__rr.state.flying);
    }
    await p.context().close();
  });

  await check('only the quotient is asked: the number left is said at the end, and 0 in the ones is a real answer', async () => {
    const p = await open();
    for (const n of ['L6-059', 'L6-061', 'L6-062']) {
      const q = byId(at(n)), m = C.math(q.castle);
      await show(p, q.id);
      if (m.q % 10 === 0) { await set(p, m.q / 10); await send(p); await has(p, words.ko.castleD2, n); }
      await right(p);
      await has(p, words.ko.castleOnlyQ.replace('{r}', m.r), n);
      assert.equal((await puzzle(p)).phase, 'done');
      assert.deepEqual(await fits(p), [], n);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });
};
