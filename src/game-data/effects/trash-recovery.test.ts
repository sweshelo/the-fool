import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept, Trigger } = await import('@/package/core/class/card');
prepareInterceptTests();

function setup() {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  autoResponder.setHandler('card', (_, payload) =>
    payload.choices?.items?.slice(0, 1).map(item => item.id)
  );
  const owner = core.getTurnPlayer();
  const opponent = owner.opponent;
  return { core, owner, opponent, autoResponder };
}

test('女神の息吹は相手のターン終了時でも手札0枚で捨札から最大2枚を回収する', async () => {
  const { owner, endTurn } = setupIntercept('1-2-138', '1-0-009', '1-0-007', false);
  owner.trash.push(
    createUnit(owner, '1-0-001'),
    createUnit(owner, '1-0-009'),
    createUnit(owner, '1-0-007')
  );
  await endTurn();
  expect(owner.hand).toHaveLength(2);
  expect(owner.trash).toHaveLength(2);
});
test('降霊の儀式は捨札のインターセプトのみを選択肢にする', async () => {
  const { owner, own, resolve, autoResponder } = setupIntercept('1-4-260', '1-0-036', '1-0-007');
  const target = new Intercept(owner, '1-3-050');
  owner.trash.push(createUnit(owner, '1-0-009'), target);
  owner.delete.push(new Intercept(owner, '1-3-050'));
  autoResponder.setHandler('card', (_, payload) =>
    payload.choices?.items?.slice(0, 1).map(item => item.id)
  );
  await resolve('drive', owner, own);
  expect(owner.hand).toContain(target);
  expect(owner.delete).toHaveLength(1);
});
for (const slots of [0, 1, 2])
  test('煌く威令は消滅10枚以上で手札の空きに合わせて回収する 空き' + slots, async () => {
    const { core, owner, resolve, autoResponder } = setupIntercept('PR-222', '1-1-075', '1-0-007');
    const max = core.room.rule.player.max.hand;
    for (let i = 0; i < max - slots; i++) owner.hand.push(createUnit(owner, '1-0-009'));
    for (let i = 0; i < 9; i++) owner.delete.push(createUnit(owner, '1-0-001'));
    autoResponder.setHandler('card', (_, payload) =>
      payload.choices?.items?.slice(0, slots).map(c => c.id)
    );
    await resolve('turnStart', owner);
    expect(owner.delete).toHaveLength(9);
    owner.delete.push(createUnit(owner, '1-0-007'));
    await resolve('turnStart', owner);
    expect(owner.hand).toHaveLength(max);
    expect(owner.delete).toHaveLength(10 - slots);
  });
test('支配者からの招待状は相手に回収できる捨札がある時に2枚引く', async () => {
  const { core, owner, opponent } = setup();
  owner.trigger.push(new Trigger(owner, 'PR-101'));
  owner.deck.push(createUnit(owner, '1-0-001'), createUnit(owner, '1-0-007'));
  const end = () => new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  await end();
  expect(owner.hand).toHaveLength(0);
  const target = createUnit(opponent, '1-0-009');
  opponent.trash.push(target);
  await end();
  expect(opponent.hand).toContain(target);
  expect(owner.hand).toHaveLength(2);
});
test('死人召喚は捨札のユニットだけを回収する', async () => {
  const { core, owner, opponent } = setup();
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  const target = createUnit(owner, '1-0-007');
  owner.trigger.push(new Trigger(owner, '1-2-125'));
  owner.trash.push(new Trigger(owner, '1-4-036'), target);
  await new Stack({ type: 'playerAttack', source: other, target: owner, core }).resolve(core);
  expect(owner.hand).toContain(target);
});
