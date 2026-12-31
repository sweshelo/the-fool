import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Trigger } = await import('@/package/core/class/card');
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

for (const cp of [2, 3])
  test('トキ☆メキ筋肉はCP不足なら単体、3CPなら全体を選べる CP' + cp, async () => {
    const { core, owner, opponent, autoResponder } = setup();
    const self = createUnit(owner, '2-3-201');
    owner.field.push(self);
    owner.cp.current = cp;
    opponent.field.push(createUnit(opponent, '1-0-007'), createUnit(opponent, '1-0-009'));
    let prompts = 0;
    autoResponder.setHandler('option', () => {
      prompts++;
      return ['2'];
    });
    await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
    expect(prompts).toBe(cp === 3 ? 1 : 0);
    expect(owner.cp.current).toBe(cp === 3 ? 0 : 2);
    expect(opponent.field.map(unit => unit.currentBP)).toEqual(
      cp === 3 ? [3000, 2000] : [5000, 6000]
    );
  });
test('絶望と狂乱の紳士は選べる相手がいなければ追加CPを払わない', async () => {
  const { core, owner, autoResponder } = setup();
  const self = createUnit(owner, '2-3-209');
  owner.field.push(self);
  owner.cp.current = 1;
  let prompts = 0;
  autoResponder.setHandler('option', () => {
    prompts++;
    return ['2'];
  });
  await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
  expect(prompts).toBe(0);
  expect(owner.cp.current).toBe(1);
});
test('ソウルスクリーマーは2枚破壊できる時だけ任意のダメージを選べる', async () => {
  const { core, owner, opponent, autoResponder } = setup();
  const self = createUnit(owner, 'PR-166');
  owner.field.push(self);
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  const drive = () => new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
  owner.trigger.push(new Trigger(owner, '1-4-036'));
  autoResponder.setHandler('option', () => ['2']);
  await drive();
  expect(other.currentBP).toBe(6000);
  owner.trigger.push(new Trigger(owner, '1-4-036'));
  autoResponder.setHandler('option', () => ['1']);
  await drive();
  expect(owner.trigger).toHaveLength(2);
  autoResponder.setHandler('option', () => ['2']);
  await drive();
  expect(owner.trigger).toHaveLength(0);
  expect(other.currentBP).toBe(1000);
});
test('風凪の太刀はブロック側で自ユニットを強化する', async () => {
  const { own, other, battle, autoResponder } = setupIntercept(
    '2-2-146',
    '1-3-030',
    '1-0-007',
    false
  );
  autoResponder.setAutoSelectFirstOption();
  await battle();
  expect(own.currentBP).toBe(8000);
  expect(other.currentBP).toBe(7000);
});
test('煉炎の貴公子は相手の2枚を破壊して1枚セットし、自ターン終了時にもセットする', async () => {
  const { core, owner, opponent, autoResponder } = setup();
  const self = createUnit(owner, '2-1-105');
  owner.field.push(self);
  opponent.field.push(createUnit(opponent, '1-0-009'));
  for (let i = 0; i < 2; i++) {
    owner.deck.push(new Trigger(owner, '1-4-036'));
    opponent.trigger.push(new Trigger(opponent, '1-4-036'));
  }
  autoResponder.setHandler('option', () => ['2']);
  await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
  expect(opponent.trigger).toHaveLength(0);
  expect(owner.trigger).toHaveLength(1);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(owner.trigger).toHaveLength(2);
});
