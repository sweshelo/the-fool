import { afterAll, beforeAll, expect, test } from 'bun:test';
import type { Stack as GameStack } from '@/package/core/class/stack';

const { System, Effect, applyEffectsToCatalog } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Trigger } = await import('@/package/core/class/card');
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
  const resolve = (
    type: GameStack['type'],
    source: GameStack['source'],
    target?: GameStack['target']
  ) => new Stack({ type, source, target, core }).resolve(core);

  return { core, owner, opponent, resolve };
}

for (const level of [1, 2, 3]) {
  test('策略の装填 Lv' + level + ' は複数種族のどちらも対象とし、レベル別の順で引く', async () => {
    const { owner, opponent, resolve } = setup();
    const tactic = new Trigger(owner, '1-3-238');
    tactic.lv = level;
    owner.trigger.push(tactic);
    const other = createUnit(owner, '1-0-009');
    const devil = createUnit(owner, '1-1-005');
    const samurai = createUnit(owner, '1-1-073');
    owner.deck.push(other, devil, samurai, createUnit(owner, '1-1-005'));
    await resolve('drive', owner, other);
    expect(owner.trigger).toHaveLength(1);
    await resolve('drive', opponent, createUnit(opponent, '1-1-073'));
    expect(owner.hand).toEqual([devil, level === 1 ? samurai : other]);
    expect(owner.deck).toHaveLength(2);
  });
}

test('策略の装填の通常ドローは同種族がデッキになくても行う', async () => {
  const { owner, opponent, resolve } = setup();
  const tactic = new Trigger(owner, '1-3-238');
  tactic.lv = 2;
  owner.trigger.push(tactic);
  const other = createUnit(owner, '1-0-009');
  owner.deck.push(other);
  await resolve('drive', opponent, createUnit(opponent, '1-3-030'));
  expect(owner.hand).toEqual([other]);
});

test('破滅のギャンブラーは被弾時に相手のCPだけを0まで減らす', async () => {
  const { owner, opponent, resolve } = setup();
  owner.trigger.push(new Trigger(owner, '1-2-064'));
  owner.cp.current = 4;
  opponent.cp.current = 1;
  await resolve('playerAttack', createUnit(owner), opponent);
  expect(owner.trigger).toHaveLength(1);
  await resolve('playerAttack', createUnit(opponent), owner);
  expect([owner.cp.current, opponent.cp.current]).toEqual([4, 0]);
});

test('静かな夜は両軍合計5体では発動せず、自ターン開始時に6体いれば全員に沈黙を与える', async () => {
  const { owner, opponent, resolve } = setup();
  owner.trigger.push(new Trigger(owner, 'PR-124'));
  owner.field.push(...Array.from({ length: 3 }, () => createUnit(owner, '1-0-009')));
  opponent.field.push(createUnit(opponent, '1-0-009'), createUnit(opponent, '1-0-009'));
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await resolve('turnStart', opponent);
  expect(owner.trigger).toHaveLength(1);
  await resolve('turnStart', owner);
  expect([...owner.field, ...opponent.field].every(unit => unit.hasKeyword('沈黙'))).toBe(true);
});

for (const attacking of [true, false]) {
  test(
    (attacking ? '攻撃' : '防御') + '時の弾切れ・一揆・スタートダッシュの対象と持続期間',
    async () => {
      const { owner, opponent, resolve } = setup();
      const ally = createUnit(owner, '1-0-009');
      const enemy = createUnit(opponent, '1-0-009');
      const other = createUnit(opponent, '1-3-030');
      owner.field.push(ally);
      opponent.field.push(enemy, other);
      owner.deck.push(createUnit(owner), createUnit(owner), createUnit(owner));
      owner.trigger.push(
        new Trigger(owner, '2-2-032'),
        new Trigger(owner, '1-4-321'),
        new Trigger(owner, '2-0-334')
      );
      await resolve('battle', attacking ? ally : enemy, attacking ? enemy : ally);
      expect(owner.trigger).toHaveLength(0);
      expect(enemy.hasKeyword('沈黙')).toBe(true);
      expect(ally.hasKeyword('沈黙')).toBe(false);
      expect(other.hasKeyword('沈黙')).toBe(false);
      expect(ally.bp).toBe(8000);
      expect(ally.currentBP).toBe(8300);
      expect(enemy.currentBP).toBe(6000);
      await resolve('turnEnd', attacking ? owner : opponent);
      expect(ally.currentBP).toBe(8000);
    }
  );
}

test('一揆は味方のコストが上回るとき、スタートダッシュはデッキ0枚のとき消費しない', async () => {
  const { owner, opponent, resolve } = setup();
  const ally = createUnit(owner, '1-0-009');
  const enemy = createUnit(opponent, '1-3-030');
  owner.field.push(ally);
  opponent.field.push(enemy);
  owner.trigger.push(new Trigger(owner, '1-4-321'), new Trigger(owner, '2-0-334'));
  await resolve('battle', ally, enemy);
  expect(owner.trigger).toHaveLength(2);
  expect(ally.currentBP).toBe(6000);
});

test('底なしの毒沼は味方登場時に双方のCPを減らし、所有者だけが1枚引く', async () => {
  const { owner, opponent, resolve } = setup();
  owner.trigger.push(new Trigger(owner, '1-4-234'));
  owner.deck.push(createUnit(owner));
  owner.cp.current = 12;
  opponent.cp.current = 3;
  await resolve('drive', opponent, createUnit(opponent, '1-0-009'));
  expect(owner.trigger).toHaveLength(1);
  await resolve('drive', owner, createUnit(owner, '1-0-009'));
  expect([owner.cp.current, opponent.cp.current]).toEqual([0, 0]);
  expect(owner.hand).toHaveLength(1);
  expect(opponent.hand).toHaveLength(0);
});

test('整理整頓は自ターン終了時に両軍をレベル1にし、全員がレベル1なら消費しない', async () => {
  const { core, owner, opponent, resolve } = setup();
  const ally = createUnit(owner, '1-0-009');
  const enemy = createUnit(opponent, '1-0-009');
  owner.field.push(ally);
  opponent.field.push(enemy);
  owner.trigger.push(new Trigger(owner, '1-2-127'));
  await resolve('turnEnd', owner);
  expect(owner.trigger).toHaveLength(1);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.clock(stack, ally, ally, 2);
  Effect.clock(stack, ally, enemy, 1);
  await stack.resolve(core);
  await resolve('turnEnd', opponent);
  expect([ally.lv, enemy.lv]).toEqual([3, 2]);
  await resolve('turnEnd', owner);
  expect([ally.lv, enemy.lv]).toEqual([1, 1]);
  expect([ally.bp, enemy.bp]).toEqual([6000, 6000]);
});

test('ジャックポットは相手コスト2なら相手に1枚、3なら自分に2枚引かせる', async () => {
  const { owner, opponent, resolve } = setup();
  owner.deck.push(createUnit(owner), createUnit(owner));
  opponent.deck.push(createUnit(opponent));
  owner.trigger.push(new Trigger(owner, '1-4-236'));
  await resolve('drive', owner, createUnit(owner, '1-0-009'));
  expect(owner.trigger).toHaveLength(1);
  await resolve('drive', opponent, createUnit(opponent, '1-1-002'));
  expect([owner.hand.length, opponent.hand.length]).toEqual([0, 1]);
  owner.trigger.push(new Trigger(owner, '1-4-236'));
  await resolve('drive', opponent, createUnit(opponent, '1-0-009'));
  expect([owner.hand.length, opponent.hand.length]).toEqual([2, 1]);
});

test('全ては夢の中で対象が手札に戻った後、後続の人海戦術は消費しない', async () => {
  const { core, owner, opponent } = setup();
  const enemy = createUnit(opponent, '1-0-009');
  const swarm = new Trigger(owner, '2-2-129');
  owner.field.push(createUnit(owner, '1-0-009'), createUnit(owner, '1-0-009'));
  owner.trigger.push(new Trigger(owner, '2-2-127'), swarm);
  await core.drive(opponent, enemy);
  expect(opponent.hand).toContain(enemy);
  expect(opponent.cp.current).toBe(3);
  expect(owner.trigger).toEqual([swarm]);
  expect(owner.field).toHaveLength(2);
});

test('全ては夢の中は固着で手札に戻らない場合も相手のCPを増やす', async () => {
  const { core, owner, opponent, resolve } = setup();
  const enemy = createUnit(opponent, '1-0-009');
  opponent.field.push(enemy);
  const stack = new Stack({ type: 'drive', source: opponent, target: enemy, core });
  Effect.keyword(stack, enemy, enemy, '固着');
  owner.trigger.push(new Trigger(owner, '2-2-127'));
  await resolve('drive', owner, createUnit(owner, '1-0-009'));
  expect(owner.trigger).toHaveLength(1);
  await stack.resolve(core);
  expect(opponent.field).toContain(enemy);
  expect(opponent.cp.current).toBe(3);
});

test('人海戦術は選べる味方が2体そろった時だけ2体を破壊し、登場した敵を破壊して1枚引く', async () => {
  const { core, owner, opponent } = setup();
  const ally = createUnit(owner, '1-0-009');
  const warded = createUnit(owner, '1-3-030');
  const other = createUnit(owner, '1-0-009');
  owner.field.push(warded, ally);
  Effect.keyword(new Stack({ type: 'drive', source: owner, core }), warded, warded, '加護');
  owner.deck.push(createUnit(owner));
  owner.trigger.push(new Trigger(owner, '2-2-129'));
  const first = createUnit(opponent, '1-0-009');
  await core.drive(opponent, first);
  expect(owner.trigger).toHaveLength(1);
  owner.field.push(other);
  const second = createUnit(opponent, '1-0-009');
  await core.drive(opponent, second);
  expect(owner.field).toEqual([warded]);
  expect(owner.trash).toContain(ally);
  expect(owner.trash).toContain(other);
  expect(opponent.field).toEqual([first]);
  expect(opponent.trash).toContain(second);
  expect(owner.hand).toHaveLength(1);
});

test('パーフェクト・ストームは相手の攻撃時に攻撃者以外も選べ、3種の禁止はターン終了で解除される', async () => {
  const { owner, opponent, resolve } = setup();
  const target = createUnit(opponent, '1-0-009');
  const attacker = createUnit(opponent, '1-3-030');
  opponent.field.push(target, attacker);
  owner.trigger.push(new Trigger(owner, '2-3-138'));
  await resolve('attack', owner, createUnit(owner, '1-0-009'));
  expect(owner.trigger).toHaveLength(1);
  await resolve('attack', opponent, attacker);
  expect(attacker.hasKeyword('攻撃禁止')).toBe(false);
  const bans = () => [
    target.hasKeyword('攻撃禁止'),
    target.hasKeyword('進化禁止'),
    target.hasKeyword('撤退禁止'),
  ];
  expect(bans()).toEqual([true, true, true]);
  await resolve('turnEnd', opponent);
  expect(bans()).toEqual([false, false, false]);
});
