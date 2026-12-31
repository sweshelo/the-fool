import { afterAll, beforeAll, expect, test } from 'bun:test';

const { System, Effect, applyEffectsToCatalog } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const sleep = System.sleep;

beforeAll(async () => {
  await applyEffectsToCatalog();
  System.sleep = async () => {};
});

afterAll(() => {
  System.sleep = sleep;
});

function setup() {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  const owner = core.getTurnPlayer();
  const opponent = owner.opponent;
  return { core, owner, opponent, autoResponder };
}
test('妖剣士ギンコは消費前の紫の枚数を戻し、味方破壊時は現在の紫で基本BPを上げる', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-3-132');
  const ally = createUnit(owner, '1-1-002');
  owner.field.push(ally);
  opponent.trigger.push(createUnit(opponent), createUnit(opponent), createUnit(opponent));
  owner.purple = 2;
  await core.drive(owner, self);
  expect([opponent.hand.length, opponent.trigger.length, owner.purple]).toEqual([2, 1, 1]);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, self, ally);
  await stack.resolve(core);
  expect(self.bp).toBe(5100);
  expect(owner.purple).toBe(1);
});
test('狂鬼イフリートは敵Lv2以上で追加加算し、被弾時に自身を選ぶとクロックアップでも加算する', async () => {
  const { core, owner, opponent, autoResponder } = setup();
  const self = createUnit(owner, '2-0-036');
  const other = createUnit(opponent, '1-0-009');
  other.lv = 2;
  opponent.field.push(other);
  await core.drive(owner, self);
  expect(owner.purple).toBe(2);
  autoResponder.setHandler('unit', () => [self.id]);
  await new Stack({ type: 'playerAttack', source: other, target: owner, core }).resolve(core);
  expect([self.lv, owner.purple]).toEqual([2, 3]);
});
test('激奏サラスヴァティーは行動権のある味方だけを強化し消費してから紫を加算する', async () => {
  const { core, owner } = setup();
  const self = createUnit(owner, '2-0-037');
  const ally = createUnit(owner, '1-1-002');
  self.active = false;
  owner.field.push(self, ally);
  const turn = () => new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  await turn();
  expect([self.bp, ally.bp, ally.active, owner.purple]).toEqual([3000, 6000, false, 1]);
  await turn();
  expect(owner.purple).toBe(1);
});
test('スピリットは紫0では発動せず、紫1なら敵を戻して消費する', async () => {
  const { core, owner, opponent } = setup();
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  owner.purple = 0;
  await core.drive(owner, createUnit(owner, '2-0-034'));
  expect(opponent.field).toContain(other);
  owner.purple = 1;
  await core.drive(owner, createUnit(owner, '2-0-034'));
  expect(opponent.hand).toContain(other);
  expect(owner.purple).toBe(0);
});
for (const ownCard of [false, true]) {
  test(
    'クシタマノミコトは自分のトリガー破壊に成功した時だけ紫を追加する 自分のカードあり=' + ownCard,
    async () => {
      const { core, owner, opponent } = setup();
      if (ownCard) owner.trigger.push(createUnit(owner));
      opponent.trigger.push(createUnit(opponent), createUnit(opponent));
      await core.drive(owner, createUnit(owner, '2-0-125'));
      expect([owner.trigger.length, opponent.trigger.length, owner.purple]).toEqual([
        0,
        1,
        ownCard ? 2 : 1,
      ]);
    }
  );
}
test('シルキーは紫の味方が攻撃した時だけゲージを増やす', async () => {
  const { core, owner } = setup();
  const self = createUnit(owner, 'SP-040');
  const red = createUnit(owner, '1-0-009');
  const purple = createUnit(owner, '2-0-031');
  owner.field.push(red, purple);
  await core.drive(owner, self);
  expect(self.hasKeyword('攻撃禁止')).toBe(true);
  expect(self.hasKeyword('無我の境地')).toBe(true);
  await new Stack({ type: 'attack', source: owner, target: red, core }).resolve(core);
  expect(owner.purple ?? 0).toBe(0);
  await new Stack({ type: 'attack', source: owner, target: purple, core }).resolve(core);
  expect(owner.purple).toBe(1);
});
test('魔弓のバルバトスは紫3以上で手札をランダムに1枚捨てさせる', async () => {
  const { core, owner, opponent } = setup();
  opponent.hand.push(createUnit(opponent), createUnit(opponent));
  owner.purple = 2;
  await core.drive(owner, createUnit(owner, '2-0-329'));
  expect(opponent.hand).toHaveLength(2);
  owner.purple = 3;
  await core.drive(owner, createUnit(owner, '2-0-329'));
  expect([opponent.hand.length, opponent.trash.length, owner.purple]).toEqual([1, 1, 3]);
});
test('美化委員ユナは自ターン終了時に紫2を消費して紫属性の味方だけを強化する', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-0-327');
  const ally = createUnit(owner, '2-0-031');
  const red = createUnit(owner, '1-0-009');
  owner.field.push(self, ally, red);
  owner.purple = 2;
  await new Stack({ type: 'turnEnd', source: opponent, core }).resolve(core);
  expect(owner.purple).toBe(2);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect([self.bp, ally.bp, red.bp, owner.purple]).toEqual([6000, 8000, 6000, 0]);
});
test('Ｐ・レックスは自ターン開始時に手札上限まで引いて紫を全消費する', async () => {
  const { core, owner } = setup();
  owner.field.push(createUnit(owner, '2-0-128'));
  owner.purple = 3;
  while (owner.hand.length < 5) owner.hand.push(createUnit(owner));
  owner.deck.push(createUnit(owner), createUnit(owner), createUnit(owner));
  await new Stack({ type: 'turnStart', source: owner, core }).resolve(core);
  expect([owner.hand.length, owner.deck.length, owner.purple]).toEqual([7, 1, 0]);
});
test('秘剣の般若は紫5で5000ダメージを与え、紫を消費しない', async () => {
  const { core, owner, opponent } = setup();
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  owner.purple = 5;
  await core.drive(owner, createUnit(owner, '2-1-123'));
  expect([other.currentBP, owner.purple]).toEqual([1000, 5]);
});
for (const purple of [1, 5]) {
  test(
    'ランブルアリゲーターは紫' + purple + 'から開始時に2減らし、終了時に残量を判定する',
    async () => {
      const { core, owner } = setup();
      const self = createUnit(owner, '2-1-124');
      owner.purple = purple;
      await core.drive(owner, self);
      expect(self.hasKeyword('貫通')).toBe(true);
      expect(self.hasKeyword('固着')).toBe(true);
      expect(self.hasKeyword('破壊効果耐性')).toBe(true);
      await new Stack({ type: 'turnStart', source: owner, core }).resolve(core);
      expect(owner.purple).toBe(Math.max(purple - 2, 0));
      await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
      expect(owner.field.includes(self)).toBe(purple === 5);
    }
  );
}
