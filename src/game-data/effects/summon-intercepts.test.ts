import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit } = await import('@/package/core/testing');
const { Trigger, Evolve } = await import('@/package/core/class/card');
prepareInterceptTests();

test('待ち合わせは双方が召喚可能になってから各自の領域から1体ずつ出す', async () => {
  const { owner, opponent, own, resolve, card } = setupIntercept('2-0-058', '1-0-036', '1-0-009');
  const ally = createUnit(owner, '1-0-007');
  owner.trash.push(ally);
  opponent.deck.push(createUnit(opponent, '1-0-009'));
  await resolve('drive', owner, own);
  expect(owner.trigger).toContain(card);
  expect(owner.field).toHaveLength(1);
  const other = createUnit(opponent, '1-0-001');
  opponent.deck.push(other);
  await resolve('drive', owner, own);
  expect(owner.field).toContain(ally);
  expect(opponent.field).toContain(other);
  expect(opponent.deck).toHaveLength(1);
  expect(owner.trash).not.toContain(ally);
});
for (const cp of [0, 1])
  test('革命の熾天使は召喚した全員にデスカウンター1を付ける CP' + cp, async () => {
    const { owner, opponent, other, autoResponder, resolve } = setupIntercept(
      'PR-228',
      '1-0-036',
      '1-0-009',
      false
    );
    owner.cp.current = cp;
    owner.trash.push(
      createUnit(owner, '1-0-027'),
      createUnit(owner, '1-0-029'),
      createUnit(owner, '1-0-001')
    );
    autoResponder.setAutoSelectFirstOption();
    await resolve('attack', opponent, other);
    expect(owner.cp.current).toBe(0);
    expect(owner.field).toHaveLength(2 + cp);
    for (const unit of owner.field.slice(1)) {
      expect(unit.catalog.color).toBe(3);
      expect(unit.delta.find(d => d.effect.type === 'death')?.count).toBe(1);
    }
  });
test('百鬼夜行は青属性15枚で残り1枠だけを使う', async () => {
  const { owner, own, resolve, card } = setupIntercept('2-2-048', '1-0-036', '1-0-009');
  for (let i = 0; i < 3; i++) owner.field.push(createUnit(owner, '1-0-036'));
  for (let i = 0; i < 14; i++) owner.trash.push(createUnit(owner, '1-0-027'));
  await resolve('drive', owner, own);
  expect(owner.trigger).toContain(card);
  owner.trash.push(createUnit(owner, '1-0-029'));
  await resolve('drive', owner, own);
  expect(owner.field).toHaveLength(5);
  expect(owner.trash).toHaveLength(15);
});
test('待ち望んだ再会は同コストの通常ユニットを選んで出す', async () => {
  const { owner, opponent, other, resolve, autoResponder } = setupIntercept(
    'PR-173',
    '1-0-036',
    '1-0-009',
    false
  );
  const ally = createUnit(owner, '1-0-036');
  owner.trash.push(new Evolve(owner, '1-0-025'), createUnit(owner, '1-0-001'), ally);
  autoResponder.setHandler('card', (_, payload) =>
    payload.choices?.items?.slice(0, 1).map(item => item.id)
  );
  await resolve('drive', opponent, other);
  expect(owner.field).toContain(ally);
});
test('すくすくグロウイングは消滅領域から出したユニットだけを強化する', async () => {
  const { owner, own, endTurn } = setupIntercept('2-2-039', '1-0-009', '1-0-007');
  const target = createUnit(owner, '1-0-001');
  owner.delete.push(target, ...Array.from({ length: 9 }, () => new Trigger(owner, '1-4-036')));
  await endTurn();
  expect(owner.field).toContain(target);
  expect(target.currentBP).toBe(5000);
  expect(own.currentBP).toBe(6000);
  expect(owner.delete).toHaveLength(9);
});
