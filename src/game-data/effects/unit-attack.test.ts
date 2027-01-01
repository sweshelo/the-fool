import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';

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

test('獣忍狼牙はコスト3以上をブロック不可にし、プレイヤーアタックで敵1体を行動済みにする', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-2-018');
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  await core.drive(owner, self);
  expect(
    self.delta.some(
      delta =>
        delta.effect.type === 'keyword' &&
        delta.effect.name === '次元干渉' &&
        delta.effect.cost === 3
    )
  ).toBe(true);
  await new Stack({ type: 'playerAttack', source: self, target: opponent, core }).resolve(core);
  expect(other.active).toBe(false);
});

test('執行官アーテーは即攻撃し、破壊されると残る味方の行動制限を解除する', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, 'PR-001');
  const own = createUnit(owner, '1-3-030');
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  await core.drive(owner, self);
  await core.drive(owner, own);
  expect(self.hasKeyword('行動制限')).toBe(false);
  expect(own.hasKeyword('行動制限')).toBe(true);
  await core.attack(self);
  expect(other.currentBP).toBe(2000);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, other, self);
  await stack.resolve(core);
  expect(own.hasKeyword('行動制限')).toBe(false);
});

test('ノーブルドラゴンの全敵への基本BP低下とクマティーの一時的な倍化は別々の攻撃で発動', async () => {
  const { core, owner, opponent } = setup();
  const dragon = createUnit(owner, 'PR-008');
  const bear = createUnit(owner, 'PR-004');
  owner.field.push(dragon, bear);
  opponent.field.push(createUnit(opponent, '1-0-009'), createUnit(opponent, '1-0-009'));
  await new Stack({ type: 'attack', source: owner, target: dragon, core }).resolve(core);
  expect(opponent.field.map(unit => unit.bp)).toEqual([4000, 4000]);
  expect(bear.currentBP).toBe(5000);
  await new Stack({ type: 'attack', source: owner, target: bear, core }).resolve(core);
  expect(bear.currentBP).toBe(10000);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(bear.currentBP).toBe(5000);
});

test('ターボモスキートは自分以外の味方の昆虫が攻撃し、自分が未行動のときだけ発動', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-4-209');
  const other = createUnit(opponent, '1-0-009');
  const insect = createUnit(owner, '1-2-045');
  owner.field.push(self, insect);
  opponent.field.push(other);
  await new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  expect(self.active).toBe(true);
  await new Stack({ type: 'attack', source: owner, target: insect, core }).resolve(core);
  expect([self.active, other.active]).toEqual([false, false]);
  other.active = true;
  await new Stack({ type: 'attack', source: owner, target: insect, core }).resolve(core);
  expect(other.active).toBe(true);
});

test('風魔小太郎は忍者のプレイヤーアタックで自身を含めた人数分のダメージを1回与える', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-003');
  const own = createUnit(owner, '1-1-002');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(self, own, createUnit(owner, '1-1-050'));
  opponent.field.push(other);
  await core.attack(own);
  expect(other.currentBP).toBe(6000);
  await core.attack(self);
  expect(other.currentBP).toBe(4000);
});

test('アクアランサーの沈黙はターン終了で外れる', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-218');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(self);
  opponent.field.push(other);
  await core.attack(self);
  expect(other.hasKeyword('沈黙')).toBe(true);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(other.hasKeyword('沈黙')).toBe(false);
});

for (const active of [true, false]) {
  test(
    'アラクノフォビアは開始時の行動権に応じて' + (active ? '80%' : '10%') + 'の判定を1回だけ行う',
    async () => {
      const { core, owner, opponent } = setup();
      const self = createUnit(opponent, '1-2-048');
      const attacker = createUnit(owner, '1-1-002');
      owner.field.push(attacker);
      await core.drive(opponent, self);
      expect(self.hasKeyword('不滅')).toBe(true);
      const threshold = active ? 0.8 : 0.1;
      const random = spyOn(Math, 'random');
      try {
        for (const value of [threshold, threshold - 0.001]) {
          self.active = active;
          const stack = new Stack({ type: 'attack', source: owner, target: attacker, core });
          random.mockClear();
          random.mockReturnValue(value);
          await stack.resolve(core);
          expect(random).toHaveBeenCalledTimes(1);
          expect(self.active).toBe(value < threshold ? !active : active);
        }
      } finally {
        random.mockRestore();
      }
    }
  );
}

for (const hand of [2, 3]) {
  test('魔性の妖狐は相手の手札' + hand + '枚で召喚時と攻撃成功時の条件を判定', async () => {
    const { core, owner, opponent } = setup();
    const self = createUnit(owner, '1-3-019');
    const other = createUnit(opponent, '1-0-009');
    other.lv = 2;
    opponent.field.push(other);
    for (let i = 0; i < hand; i++) opponent.hand.push(createUnit(opponent));
    const card = new Intercept(owner, '1-0-074');
    owner.deck.push(card);
    await core.drive(owner, self);
    expect(owner.hand.includes(card)).toBe(hand === 2);
    await new Stack({ type: 'playerAttack', source: self, target: opponent, core }).resolve(core);
    expect(opponent.trash.includes(other)).toBe(hand === 2);
  });
}

test('ケロール・レッドは登場時に狂戦士を得て攻撃時に2000ダメージ、ゴーストフェンサーは被弾で相手ゲージを減らす', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-0-002');
  const other = createUnit(opponent, '1-3-220');
  opponent.field.push(other);
  owner.joker.gauge = 40;
  await core.drive(owner, self);
  expect(self.hasKeyword('狂戦士')).toBe(true);
  await new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  expect(other.currentBP).toBe(3000);
  expect(owner.joker.gauge).toBe(40);
  await new Stack({ type: 'playerAttack', source: self, target: opponent, core }).resolve(core);
  expect(owner.joker.gauge).toBe(35);
});

test('アイラ・ブランは天使が3体揃うとCPと選んだ味方の基本BPを増やす', async () => {
  const { core, owner } = setup();
  const self = createUnit(owner, '2-0-320');
  owner.field.push(self, createUnit(owner, '1-0-023'));
  owner.cp.current = 0;
  await new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  expect(owner.cp.current).toBe(0);
  owner.field.push(createUnit(owner, '1-0-023'));
  await new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  expect([owner.cp.current, self.bp]).toEqual([1, 7000]);
});
