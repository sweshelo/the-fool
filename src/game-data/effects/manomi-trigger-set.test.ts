import { expect, test } from 'bun:test';
import { prepareInterceptTests } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
prepareInterceptTests();

async function prepare() {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  const owner = core.getTurnPlayer(),
    opponent = owner.opponent;
  const self = createUnit(owner, '2-3-103'),
    other = createUnit(opponent, '1-0-011');
  await core.drive(owner, self);
  const boot = () =>
    core.handleMessage({
      action: { type: 'game', handler: 'core' },
      payload: { type: 'Boot', player: owner.id, target: self },
    });
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  return { core, owner, opponent, autoResponder, stack, self, other, boot };
}
test('マノミ自身を含む味方の海洋が登場した時だけ、空き枠にデッキからセット', async () => {
  const { core } = createTestContext();
  const owner = core.getTurnPlayer(),
    opponent = owner.opponent;
  const card = createUnit(owner),
    extra = createUnit(owner);
  owner.deck.push(card);
  await core.drive(owner, createUnit(owner, '2-3-103'));
  expect(owner.trigger).toEqual([card]);
  owner.deck.push(extra);
  await core.drive(owner, createUnit(owner, '1-0-009'));
  await core.drive(opponent, createUnit(opponent, '1-0-038'));
  expect(owner.deck).toEqual([extra]);
  await core.drive(owner, createUnit(owner, '1-0-038'));
  expect(owner.trigger).toEqual([card, extra]);
  owner.trigger.push(createUnit(owner), createUnit(owner));
  owner.deck.push(createUnit(owner));
  await core.drive(owner, createUnit(owner, '1-0-038'));
  expect(owner.trigger).toHaveLength(4);
  expect(owner.deck).toHaveLength(1);
});
test('敵なし・選べる海洋なし・満杯では起動不可。敵の加護はランダムダメージを妨げない', async () => {
  const { self, owner, opponent, stack, other } = await prepare();
  expect(self.canBoot).toBe(false);
  opponent.field.push(other);
  Effect.keyword(stack, other, other, '加護');
  expect(self.canBoot).toBe(true);
  owner.trigger.push(...Array.from({ length: 4 }, () => createUnit(owner)));
  expect(self.canBoot).toBe(false);
  owner.trigger.pop();
  expect(self.canBoot).toBe(true);
  Effect.keyword(stack, self, self, '加護');
  expect(self.canBoot).toBe(false);
});
test('最後の1枠へ自身をセットでき、もう一度起動してもダメージを重複させない', async () => {
  const { self, owner, opponent, other, boot, stack } = await prepare();
  opponent.field.push(other);
  owner.trigger.push(createUnit(owner), createUnit(owner), createUnit(owner));
  Effect.keyword(stack, other, other, '加護');
  await boot();
  await boot();
  expect(other.currentBP).toBe(1000);
  expect(owner.trigger).toHaveLength(4);
  expect(owner.trigger.at(-1)).toBe(self);
  expect(owner.field).toHaveLength(0);
});
test('選んだ海洋の現在BPでダメージを与え、常時効果も解除する', async () => {
  const { self, owner, opponent, other, boot, stack, autoResponder, core } = await prepare();
  const source = createUnit(owner, '2-3-219'),
    ally = createUnit(owner, '2-3-219');
  owner.field.push(source, ally);
  opponent.field.push(other);
  await new Stack({ type: '_messageReceived', source: owner, core }).resolve(core);
  expect(ally.hasKeyword('秩序の盾')).toBe(true);
  expect(ally.delta.some(delta => delta.source?.unit === source.id)).toBe(true);
  Effect.modifyBP(stack, self, source, 1000, { event: 'turnEnd', count: 1 });
  Effect.modifyBP(stack, other, other, 2000, { isBaseBP: true });
  autoResponder.setHandler('unit', () => [source.id]);
  await boot();
  expect(other.currentBP).toBe(1000);
  expect(owner.trigger).toEqual([source]);
  expect(self.canBoot).toBe(false);
  expect(ally.delta.some(delta => delta.source?.unit === source.id)).toBe(false);
});
test('ダメージが防がれた場合は海洋を場に残す', async () => {
  const { self, owner, opponent, stack, other, boot } = await prepare();
  opponent.field.push(other);
  Effect.keyword(stack, other, other, '秩序の盾');
  await boot();
  expect(other.currentBP).toBe(other.bp);
  expect(owner.field).toContain(self);
  expect(owner.trigger).toHaveLength(0);
});
test('設定上限が3枚でも満杯なら起動不可、5枚でも4枚からは起動不可', async () => {
  const { core, self, owner, opponent, other } = await prepare();
  opponent.field.push(other);
  owner.trigger.push(createUnit(owner), createUnit(owner), createUnit(owner));
  core.room.rule.player.max.trigger = 3;
  expect(self.canBoot).toBe(false);
  core.room.rule.player.max.trigger = 5;
  expect(self.canBoot).toBe(true);
  owner.trigger.push(createUnit(owner));
  expect(self.canBoot).toBe(false);
});
test('複製した海洋は破壊に成功してもトリガーゾーンに残らない', async () => {
  const { self, owner, opponent, autoResponder, boot } = await prepare();
  const copy = self.clone(owner, true);
  owner.field.push(copy);
  autoResponder.setHandler('unit', () => [copy.id]);
  const enemy = createUnit(opponent, '1-0-009');
  opponent.field.push(enemy);
  await boot();
  expect(opponent.trash).toContain(enemy);
  expect(owner.field).toEqual([self]);
  expect(owner.trigger).toHaveLength(0);
});
