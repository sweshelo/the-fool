import { afterAll, beforeAll, expect, test } from 'bun:test';

const { System, applyEffectsToCatalog } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Evolve } = await import('@/package/core/class/card');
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
test('竜魔人ドラゴニュートは登場時に異なる3体、攻撃時に敵全体を焼き、自ターン終了で成長する', async () => {
  const { owner, opponent, core } = setup();
  owner.purple = 3;
  const base = createUnit(owner, '2-0-031');
  const self = new Evolve(owner, '2-0-043');
  owner.field.push(base);
  while (opponent.field.length < 4) opponent.field.push(createUnit(opponent, '1-0-007'));
  await core.drive(owner, self, base);
  expect(owner.purple).toBe(0);
  expect(opponent.field.filter(unit => unit.currentBP === 2000)).toHaveLength(3);
  await new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  expect(opponent.field.map(unit => unit.currentBP)).toEqual([5000]);
  await new Stack({ type: 'turnEnd', source: opponent, core }).resolve(core);
  expect(self.bp).toBe(5000);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(self.bp).toBe(7000);
});
test('ブレイクハウンドは紫を消費せずトリガーを破壊し、戦闘勝利で紫を1増やす', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, '2-0-029');
  owner.purple = 1;
  opponent.trigger.push(createUnit(opponent), createUnit(opponent));
  await core.drive(owner, self);
  expect(opponent.trigger).toHaveLength(1);
  expect(owner.purple).toBe(1);
  await new Stack({ type: 'win', source: createUnit(opponent), target: self, core }).resolve(core);
  expect(owner.purple).toBe(2);
});
test('紫鷹丸は自身を含め侍の登場で紫を増やし、戦闘中の侍の基本BPに反映する', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, '2-0-325');
  const samurai = createUnit(owner, '1-1-073');
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  await core.drive(owner, self);
  await core.drive(owner, samurai);
  expect(owner.purple).toBe(2);
  await new Stack({ type: 'battle', source: other, target: samurai, core }).resolve(core);
  expect([self.bp, samurai.bp]).toEqual([4000, 3000]);
});
for (const purple of [2, 3]) {
  test(
    '麗忍のエリカは忍者3体で即攻撃し、攻撃時の紫' + purple + 'でコスト3のブロック可否が変わる',
    async () => {
      const { owner, opponent, core, autoResponder } = setup();
      owner.field.push(createUnit(owner, '1-0-032'), createUnit(owner, '1-0-032'));
      const self = createUnit(owner, '2-3-131');
      opponent.field.push(createUnit(opponent, '1-0-009'));
      await core.drive(owner, self);
      expect(self.hasKeyword('行動制限')).toBe(false);
      owner.purple = purple;
      autoResponder.setAutoBlockFirst();
      await core.attack(self);
      expect(opponent.life.current).toBe(purple === 2 ? 8 : 7);
    }
  );
}
test('クイーンターマイトは両軍の登場を種族で判定し、味方の昆虫の攻撃成功で紫を増やす', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, '2-3-023');
  const other = createUnit(opponent, '1-1-002');
  await core.drive(owner, self);
  await core.drive(opponent, other);
  expect([self.bp, other.bp]).toEqual([5000, 4000]);
  await new Stack({ type: 'playerAttack', source: other, target: owner, core }).resolve(core);
  expect(owner.purple ?? 0).toBe(0);
  await new Stack({ type: 'playerAttack', source: self, target: opponent, core }).resolve(core);
  expect(owner.purple).toBe(1);
});
test('エンプーサはレベル2以上の敵を破壊した時だけ紫を消費する', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, '2-0-031');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(self);
  opponent.field.push(other);
  owner.purple = 1;
  const attack = () =>
    new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  await attack();
  expect(owner.purple).toBe(1);
  other.lv = 2;
  await attack();
  expect(owner.purple).toBe(0);
  expect(opponent.trash).toContain(other);
});
test('クラブゲイナーは紫3で不屈とBP補正を得て、紫2に戻っても消滅効果耐性は残る', async () => {
  const { owner, core } = setup();
  const self = createUnit(owner, '2-0-030');
  owner.purple = 2;
  await core.drive(owner, self);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  owner.purple = 3;
  await stack.resolve(core);
  expect(self.currentBP).toBe(7000);
  expect(self.hasKeyword('不屈')).toBe(true);
  owner.purple = 2;
  await stack.resolve(core);
  expect(self.currentBP).toBe(5000);
  expect(self.hasKeyword('不屈')).toBe(false);
  expect(self.hasKeyword('消滅効果耐性')).toBe(true);
});
test('静海ピスケスは紫3で沈黙を与え、紫は減らない', async () => {
  const { owner, opponent, core } = setup();
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  owner.purple = 2;
  await core.drive(owner, createUnit(owner, '2-2-025'));
  expect(other.hasKeyword('沈黙')).toBe(false);
  owner.purple = 3;
  await core.drive(owner, createUnit(owner, '2-2-025'));
  expect(other.hasKeyword('沈黙')).toBe(true);
  expect(owner.purple).toBe(3);
});
test('アマゾネスは別の味方が防御側で劣勢の時、紫2を消費して攻撃側を破壊する', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, '2-0-219');
  const ally = createUnit(owner, '1-1-002');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(ally);
  opponent.field.push(other);
  owner.purple = 2;
  await core.drive(owner, self);
  expect(self.hasKeyword('不屈')).toBe(true);
  await new Stack({ type: 'battle', source: other, target: ally, core }).resolve(core);
  expect(opponent.trash).toContain(other);
  expect(owner.purple).toBe(0);
});
test('マルバスは攻撃時の貫通とBPだけターン終了で失う', async () => {
  const { owner, core } = setup();
  const self = createUnit(owner, '2-0-129');
  owner.purple = 2;
  await core.drive(owner, self);
  await new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  expect(self.currentBP).toBe(6000);
  expect(self.hasKeyword('貫通')).toBe(true);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(self.currentBP).toBe(4000);
  expect(self.hasKeyword('貫通')).toBe(false);
  expect(self.hasKeyword('不屈')).toBe(true);
  expect(owner.purple).toBe(2);
});
