import { afterAll, beforeAll, expect, test } from 'bun:test';

const { System, Effect, applyEffectsToCatalog } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept } = await import('@/package/core/class/card');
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
  return { core, owner, opponent };
}
for (const attacking of [true, false]) {
  const role = attacking ? '攻撃' : '防御';
  test(role + '時に鳥人スパルナはデッキ枚数分強化され、ターン終了で戻る', async () => {
    const { core, owner, opponent } = setup();
    const self = createUnit(owner, '1-3-103');
    await core.drive(owner, self);
    const other = createUnit(opponent, '1-0-009');
    opponent.field.push(other);
    owner.deck.push(createUnit(owner), createUnit(owner));
    await new Stack({
      type: 'battle',
      source: attacking ? self : other,
      target: attacking ? other : self,
      core,
    }).resolve(core);
    expect(self.hasKeyword('無我の境地')).toBe(true);
    expect(self.currentBP).toBe(4200);
    await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
    expect(self.currentBP).toBe(4000);
  });

  test(role + '時のコロポックルは劣勢のときだけ一時強化と貫通を得る', async () => {
    const { core, owner, opponent } = setup();
    const self = createUnit(owner, 'SP-039');
    await core.drive(owner, self);
    for (const id of ['1-0-001', '1-0-009']) {
      const other = createUnit(opponent, id);
      opponent.field.push(other);
      await new Stack({
        type: 'battle',
        source: attacking ? self : other,
        target: attacking ? other : self,
        core,
      }).resolve(core);
      expect(self.currentBP).toBe(id === '1-0-001' ? 3000 : 8000);
      expect(self.hasKeyword('貫通')).toBe(id === '1-0-009');
    }
    await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
    expect(self.hasKeyword('貫通')).toBe(false);
    expect(self.hasKeyword('不屈')).toBe(true);
  });

  test(role + '時に不知火玖式は戦闘相手だけを戻し、自身の行動権を消費する', async () => {
    const { core, owner, opponent } = setup();
    const self = createUnit(owner, '2-0-010');
    const other = createUnit(opponent, '1-0-009');
    owner.field.push(self);
    opponent.field.push(other);
    await new Stack({
      type: 'battle',
      source: attacking ? self : other,
      target: attacking ? other : self,
      core,
    }).resolve(core);
    expect(opponent.hand).toEqual([other]);
    expect(self.active).toBe(false);
  });
}

test('雷人エルサンダーのブロック強化は神託を消費して1回だけ適用する', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-0-205');
  const other = createUnit(opponent, '1-1-002');
  opponent.field.push(other);
  await core.drive(owner, self);
  expect(self.hasKeyword('次元干渉')).toBe(true);
  expect(self.hasKeyword('神託')).toBe(true);
  for (let i = 0; i < 2; i++)
    await new Stack({ type: 'block', source: other, target: self, core }).resolve(core);
  expect(self.hasKeyword('神託')).toBe(false);
  expect(self.currentBP).toBe(9000);
  await new Stack({ type: 'turnEnd', source: opponent, core }).resolve(core);
  expect(self.currentBP).toBe(4000);
});

test('ダイダラボッチは登場時とブロック時それぞれで人数差を判定', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-033');
  const other = createUnit(opponent, '1-1-002');
  opponent.field.push(other);
  await core.drive(owner, self);
  expect(self.hasKeyword('不屈')).toBe(false);
  opponent.field.push(createUnit(opponent, '1-1-002'));
  await new Stack({ type: 'block', source: other, target: self, core }).resolve(core);
  expect(self.currentBP).toBe(10000);
});

test('爆撃獣カーバンくんは劣勢の味方のために自身を破壊し、敵の現在BPを半減する', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-2-116');
  const own = createUnit(owner, '1-3-030');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(self, own);
  opponent.field.push(other);
  await new Stack({ type: 'battle', source: own, target: other, core }).resolve(core);
  expect(owner.trash).toContain(self);
  expect(other.currentBP).toBe(3000);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(other.currentBP).toBe(6000);
});

test('芳春のウズメは戦闘する緑属性の味方だけを強化する', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, 'PR-077');
  const green = createUnit(owner, '1-3-030');
  const red = createUnit(owner, '1-0-009');
  const other = createUnit(opponent, '1-3-030');
  owner.field.push(self, green, red);
  opponent.field.push(other);
  await new Stack({ type: 'battle', source: red, target: other, core }).resolve(core);
  expect([green.bp, red.bp]).toEqual([5000, 6000]);
  await new Stack({ type: 'battle', source: green, target: other, core }).resolve(core);
  expect([green.bp, other.bp]).toEqual([6000, 5000]);
});

test('ONI番長は劣勢時に異なる敵2体に3000ダメージを与える', async () => {
  const { core, owner, opponent } = setup();
  const oni = createUnit(owner, '1-3-002');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(oni);
  opponent.field.push(other, createUnit(opponent, '1-1-002'), createUnit(opponent, '1-0-007'));
  await new Stack({ type: 'battle', source: oni, target: other, core }).resolve(core);
  expect(opponent.field.map(unit => unit.bp - unit.currentBP).sort()).toEqual([0, 3000, 3000]);
});

test('ドラゴンゾンビはブロックで行動権を消費し、各ターンの終了で異なる効果を使う', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-2-042');
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  await core.drive(owner, self);
  expect(self.hasKeyword('不滅')).toBe(true);
  await new Stack({ type: 'block', source: other, target: self, core }).resolve(core);
  expect(self.active).toBe(false);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(self.bp).toBe(3000);
  await new Stack({ type: 'turnEnd', source: opponent, core }).resolve(core);
  expect(owner.trash).toContain(self);
  expect(opponent.trash).toContain(other);
});

test('アイアンメイデンは相手CP0で味方が戦闘破壊された場合だけ反応', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-113');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(self);
  opponent.field.push(other);
  const cases: ['battle' | 'effect', number, boolean][] = [
    ['effect', 0, false],
    ['battle', 1, false],
    ['battle', 0, true],
  ];
  for (const [cause, cp, destroyed] of cases) {
    const unit = createUnit(owner, '1-1-002');
    owner.field.push(unit);
    const stack = new Stack({ type: '_messageReceived', source: owner, core });
    opponent.cp.current = cp;
    Effect.break(stack, other, unit, cause);
    await stack.resolve(core);
    expect(opponent.trash.includes(other)).toBe(destroyed);
  }
});

for (const type of ['win', 'playerAttack']) {
  test('ガラテイアは' + type + 'でデッキのインターセプトを選んで加える', async () => {
    const { core, autoResponder } = createTestContext();
    const owner = core.getTurnPlayer();
    const self = createUnit(owner, '2-0-113');
    const other = createUnit(owner.opponent, '1-1-002');
    owner.field.push(self);
    const card = new Intercept(owner, '1-0-074');
    owner.deck.push(createUnit(owner), new Intercept(owner, '1-0-074'), card);
    autoResponder.setHandler('card', (_, payload) => {
      expect(payload.choices?.items).toHaveLength(2);
      return [card.id];
    });
    if (type === 'win')
      await new Stack({ type: 'win', source: other, target: self, core }).resolve(core);
    else await core.attack(self);
    expect(owner.hand).toEqual([card]);
  });
}
