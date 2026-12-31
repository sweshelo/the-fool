import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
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

for (const [id, virus] of Object.entries({ '1-4-012': '縛', '1-4-118': '貫', '1-4-113': '溢' }))
  test('フォースは相手の既存ウィルスを入れ替える ' + virus, async () => {
    const { core, owner, opponent } = setup();
    const self = createUnit(owner, id);
    owner.field.push(self);
    const old = createUnit(opponent, '＜ウィルス・炎＞');
    opponent.field.push(old, ...Array.from({ length: 4 }, () => createUnit(opponent, '1-0-009')));
    await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
    expect(owner.field).toHaveLength(1);
    expect(opponent.field).toHaveLength(5);
    expect(opponent.field).not.toContain(old);
    const added = opponent.field.find(unit => unit.catalogId === '＜ウィルス・' + virus + '＞');
    expect(added?.hasKeyword('攻撃禁止')).toBe(true);
    expect(added?.hasKeyword('防御禁止')).toBe(true);
    expect(added?.delta.find(d => d.effect.type === 'life')?.count).toBe(2);
  });
test('ジェネレイトは自分の空き枠がない時はキーワードも付けない', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-4-227');
  owner.field.push(self, ...Array.from({ length: 4 }, () => createUnit(owner, '1-0-009')));
  const drive = () => new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
  await drive();
  expect(self.hasKeyword('不屈')).toBe(false);
  owner.field.pop();
  await drive();
  expect(self.hasKeyword('不屈')).toBe(true);
  expect(owner.field.some(unit => unit.catalogId === '＜ウィルス・力＞')).toBe(true);
  expect(opponent.field).toHaveLength(0);
});
test('火炎の咆哮は相手に空きができた時だけ発動し自分の行動制限を外す', async () => {
  const { core, owner, opponent, own, card, resolve } = setupIntercept(
    '1-4-053',
    '1-0-009',
    '1-0-007'
  );
  opponent.field.push(...Array.from({ length: 4 }, () => createUnit(opponent, '1-0-009')));
  const stack = new Stack({ type: '_messageReceived', core, source: owner });
  Effect.keyword(stack, own, own, '行動制限');
  await resolve('drive', owner, own);
  expect(owner.trigger).toContain(card);
  expect(own.hasKeyword('行動制限')).toBe(true);
  opponent.field.pop();
  await resolve('drive', owner, own);
  expect(own.hasKeyword('行動制限')).toBe(false);
  expect(opponent.field.some(unit => unit.catalogId === '＜ウィルス・炎＞')).toBe(true);
});
test('捕縛の雷光は行動済の相手だけを手札に戻す', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-4-058', '1-1-075', '1-0-007');
  other.active = false;
  await resolve('drive', owner, own);
  expect(opponent.hand).toContain(other);
  expect(opponent.field.map(unit => unit.catalogId)).toEqual(['＜ウィルス・縛＞']);
});
