import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Trigger, Evolve } = await import('@/package/core/class/card');
prepareInterceptTests();

function prepare(attacking = true) {
  const game = setupIntercept('PR-185', '2-0-128', '1-0-009', attacking);
  game.owner.purple = 3;
  const drive = () => game.resolve('drive', game.owner, game.own);
  return { ...game, drive };
}
test('ビフォーアフターは紫3・味方4体までで発動しゲージを消費しない', async () => {
  const { owner, opponent, other, card, drive, resolve, autoResponder } = prepare();
  const returning = createUnit(owner, '1-0-009');
  owner.field.push(returning, createUnit(owner), createUnit(owner));
  autoResponder.setHandler('unit', () => [returning.id]);
  await resolve('drive', opponent, other);
  expect(owner.trigger).toContain(card);
  owner.purple = 2;
  await drive();
  expect(owner.trigger).toContain(card);
  owner.purple = 3;
  owner.field.push(createUnit(owner));
  await drive();
  expect(owner.trigger).toContain(card);
  owner.field.pop();
  await drive();
  expect(owner.trigger).not.toContain(card);
  expect(owner.purple).toBe(3);
  expect(owner.hand).toEqual([returning]);
});
test('デッキの最後の1枚を特殊召喚したら、戻したカードを引き捨札と消滅領域を維持する', async () => {
  const { owner, drive, autoResponder } = prepare();
  const returning = createUnit(owner, '1-0-009'),
    next = createUnit(owner, '2-0-025'),
    trash = createUnit(owner, '1-1-002'),
    deleted = createUnit(owner);
  owner.field.push(returning);
  owner.deck.push(next);
  owner.trash.push(trash);
  owner.delete.push(deleted);
  autoResponder.setHandler('unit', () => [returning.id]);
  await drive();
  expect(owner.field).toContain(next);
  expect(owner.hand).toEqual([returning]);
  expect(owner.trash).toContain(trash);
  expect(owner.delete).toContain(deleted);
});
test('デッキに戻した紫のコスト5も候補に加え、コスト6・進化・他色を除く', async () => {
  const { owner, own, drive } = prepare();
  const other = createUnit(owner, '1-0-009'),
    high = createUnit(owner, '2-0-044'),
    evolve = new Evolve(owner, '2-0-043');
  const generation = own.generation;
  owner.deck.push(other, high, evolve);
  await drive();
  expect(owner.field).toEqual([own]);
  expect(own.generation).toBe(generation + 1);
  expect(own.hasKeyword('行動制限')).toBe(true);
  expect(owner.hand).toEqual([other]);
  expect(owner.deck).toEqual([high, evolve]);
});
test('常時効果を解除し、デッキ移動では手札バウンスに反応するトリガーを発動させない', async () => {
  const { owner, drive, autoResponder, core, other } = prepare(false);
  const supporter = createUnit(owner, '1-1-019'),
    ally = createUnit(owner, '1-0-014'),
    trigger = new Trigger(owner, '1-4-123');
  owner.field.push(supporter, ally);
  owner.trigger.push(trigger);
  owner.trash.push(createUnit(owner));
  await new Stack({ type: '_messageReceived', source: owner, core }).resolve(core);
  expect(ally.currentBP).toBe(ally.bp + 1000);
  autoResponder.setHandler('unit', () => [supporter.id]);
  await drive();
  expect(owner.hand).toContain(supporter);
  expect(ally.currentBP).toBe(ally.bp);
  expect(owner.trigger).toContain(trigger);

  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.bounce(stack, other, ally, 'hand');
  await stack.resolve(core);
  expect(owner.trigger).not.toContain(trigger);
  expect(owner.hand).toContain(ally);
  expect(owner.field.some(unit => unit.catalogId === '1-0-001')).toBe(true);
});
for (const copy of [true, false])
  test('複製とウィルスはデッキに含めず、本当に空ならデッキを再構築する。複製=' + copy, async () => {
    const { owner, own, autoResponder, drive } = prepare();
    const returning = copy ? own.clone(owner, true) : createUnit(owner, '＜ウィルス・炎＞');
    owner.field.push(returning);
    owner.library.push('1-1-002');
    owner.trash.push(createUnit(owner));
    owner.delete.push(createUnit(owner));
    autoResponder.setHandler('unit', () => [returning.id]);
    await drive();
    expect(owner.field).toEqual([own]);
    expect(owner.hand.map(card => card.catalogId)).toEqual(['1-1-002']);
    expect(owner.deck).toHaveLength(0);
    expect(owner.delete).toHaveLength(0);
    expect(owner.trash.map(card => card.catalogId)).toEqual(['PR-185']);
  });
