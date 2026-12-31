import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { System } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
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
import { spyOn } from 'bun:test';
test('選告・深緑の魔素は相手が選び、出した側のユニットを強化する', async () => {
  const { core, owner, opponent, autoResponder } = setup();
  const self = createUnit(owner, '2-1-016');
  owner.field.push(self);
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  autoResponder.setHandler('option', () => ['2']);
  const prompt = spyOn(System, 'prompt');
  try {
    await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
    expect(
      prompt.mock.calls.some(([, id, choices]) => id === opponent.id && choices.type === 'option')
    ).toBe(true);
    expect(self.currentBP).toBe(9000);
    expect(other.currentBP).toBe(6000);
  } finally {
    prompt.mockRestore();
  }
});
test('紫葉の海は紫0でゲージを増やし、1で消費して自分を強化できる', async () => {
  const { core, owner, autoResponder } = setup();
  const self = createUnit(owner, '2-0-218');
  owner.field.push(self);
  owner.purple = 0;
  let prompts = 0;
  autoResponder.setHandler('option', () => {
    prompts++;
    return ['2'];
  });
  const drive = () => new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
  await drive();
  expect(prompts).toBe(0);
  expect(owner.purple).toBe(1);
  await drive();
  expect(prompts).toBe(1);
  expect(owner.purple).toBe(0);
  expect(self.currentBP).toBe(6000);
  expect(self.hasKeyword('秩序の盾')).toBe(true);
});
test('命の秤は登場した側がスピードムーブを選ぶとその側だけライフを失う', async () => {
  const { owner, opponent, other, resolve, autoResponder } = setupIntercept(
    '1-4-244',
    '1-0-036',
    '1-0-007',
    false
  );
  autoResponder.setHandler('option', () => ['2']);
  await resolve('drive', opponent, other);
  expect(opponent.life.current).toBe(7);
  expect(owner.life.current).toBe(8);
});
test('ライト・カーテンはカードの使用CPと回復に必要な追加1CPを区別する', async () => {
  const { owner, own, resolve, card } = setupIntercept('2-2-047', '1-1-075', '1-0-007');
  own.active = false;
  await resolve('drive', owner, own);
  expect(owner.trigger).toContain(card);
  expect(own.active).toBe(false);
  owner.cp.current++;
  await resolve('drive', owner, own);
  expect(own.active).toBe(true);
  expect(owner.cp.current).toBe(0);
});
test('ライト・カーテンは追加CPなしでも相手の行動済ユニットを戻せる', async () => {
  const { owner, opponent, other, own, resolve } = setupIntercept('2-2-047', '1-1-075', '1-0-007');
  other.active = false;
  await resolve('drive', owner, own);
  expect(opponent.hand).toContain(other);
  expect(owner.cp.current).toBe(0);
});
test('無常の燐火の第2効果は登場した赤と相手1体にダメージを与える', async () => {
  const { owner, other, own, resolve, autoResponder } = setupIntercept(
    '2-2-043',
    '1-0-009',
    '1-0-007'
  );
  autoResponder.setHandler('option', () => ['2']);
  await resolve('drive', owner, own);
  expect(own.currentBP).toBe(1000);
  expect(other.currentBP).toBe(2000);
});
