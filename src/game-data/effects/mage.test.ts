import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';
import type { Stack as GameStack } from '@/package/core/class/stack';

const { System, Effect, EffectHelper, applyEffectsToCatalog, getCardEffect } =
  await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { default: catalog } = await import('@/game-data/catalog');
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

  return { core, owner, opponent, autoResponder, resolve };
}

const { Intercept, Trigger, Unit } = await import('@/package/core/class/card');

test('ヘスティアのターン終了時の抽選対象は全魔導士と一致する', async () => {
  const { owner, resolve } = setup();
  owner.field.push(createUnit(owner, '2-3-005'));
  const random = spyOn(EffectHelper, 'random');
  try {
    await resolve('turnEnd', owner);
    const mages = [...catalog.values()].filter(card => card.species?.includes('魔導士'));
    expect(new Set(random.mock.calls[0]?.[0])).toEqual(new Set(mages));
    expect(owner.hand).toHaveLength(1);
    expect(owner.hand[0]?.catalog.species).toContain('魔導士');
  } finally {
    random.mockRestore();
  }
});

test('ヘスティアが作成できる全魔導士に効果が登録されている', () => {
  const mages = [...catalog.values()].filter(card => card.species?.includes('魔導士'));
  expect(mages.length).toBeGreaterThanOrEqual(83);
  const { core, owner } = setup();
  const stack = new Stack({ type: 'turnEnd', source: owner, core });
  for (const mage of mages) {
    const card = Effect.make(stack, owner, mage.id);
    expect(card, mage.id).toBeInstanceOf(Unit);
    const handlers = Object.entries(getCardEffect(mage.id) ?? {});
    expect(handlers.length, mage.id).toBeGreaterThan(0);
    for (const [key, handler] of handlers) expect(card?.catalog[key], mage.id).toBe(handler);
    owner.hand.pop();
  }
});

test('冥姫ニュクスはユニットのみ3枚回収し、破壊時は自身を手札に戻す', async () => {
  const { core, owner, opponent } = setup();
  const nyx = createUnit(owner, '1-0-112');
  const other = new Intercept(owner, '1-0-077');
  owner.trash.push(other, ...Array.from({ length: 4 }, () => createUnit(owner)));
  await core.drive(owner, nyx);
  expect(owner.hand.length).toBe(3);
  expect(owner.trash).toContain(other);
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.break(stack, createUnit(opponent), nyx);
  await stack.resolve(core);
  expect(owner.hand).toContain(nyx);
  expect(owner.trash).not.toContain(nyx);
});

for (const [id, level] of new Map([
  ['1-1-015', 2],
  ['PR-003', 3],
])) {
  test(id + ' は指定レベル以上の敵だけを破壊する', async () => {
    const { core, owner, opponent } = setup();
    const low = createUnit(opponent);
    low.lv = level - 1;
    const high = createUnit(opponent);
    high.lv = level;
    opponent.field.push(low, high);
    await core.drive(owner, createUnit(owner, id));
    expect(opponent.field).toContain(low);
    expect(opponent.trash).toContain(high);
  });
}

test('暁姫ニュクスは他の魔導士2体の登場でレベル3になり敵全体に4500ダメージ', async () => {
  const { core, owner, opponent } = setup();
  const nyx = createUnit(owner, 'PR-059');
  const enemy = createUnit(opponent, '1-0-009');
  opponent.field.push(enemy);
  const mage = createUnit(owner, '1-1-014');
  owner.deck.push(createUnit(owner), mage);
  await core.drive(owner, nyx);
  expect(owner.hand).toContain(mage);
  expect(nyx.lv).toBe(1);
  await core.drive(owner, createUnit(owner, '1-1-014'));
  await core.drive(owner, createUnit(owner, '1-2-054'));
  expect(nyx.lv).toBe(3);
  expect(enemy.currentBP).toBe(1500);
});

test('クラウンソーサレスの選略①はCPとコストを変えずに1枚セットする', async () => {
  const { core, owner, autoResponder } = setup();
  autoResponder.setAutoSelectFirstOption();
  owner.cp.current = 2;
  owner.deck.push(new Intercept(owner, '1-0-077'), new Intercept(owner, '1-0-082'));
  await core.drive(owner, createUnit(owner, '2-3-226'));
  expect(owner.cp.current).toBe(2);
  expect(owner.trigger).toHaveLength(1);
  for (const card of owner.trigger) expect(card.currentCost).toBe(card.catalog.cost);
});

test('クラウンソーサレスの選略②でセットした2枚のコストはターン終了時に戻る', async () => {
  const { core, owner, autoResponder, resolve } = setup();
  autoResponder.setHandler('option', () => ['2']);
  owner.cp.current = 2;
  const cards = [new Intercept(owner, '1-0-077'), new Intercept(owner, '1-0-082')];
  owner.deck.push(createUnit(owner), ...cards);
  await core.drive(owner, createUnit(owner, '2-3-226'));
  expect(owner.cp.current).toBe(0);
  expect(owner.trigger.length).toBe(2);
  for (const card of cards) expect(card.currentCost).toBe(card.catalog.cost - 1);
  await resolve('turnEnd', owner);
  for (const card of cards) expect(card.currentCost).toBe(card.catalog.cost);
});

test('オピュクスは紫5体で全体ダメージを生き残った敵を破壊する', async () => {
  const { core, owner, opponent } = setup();
  owner.field.push(...Array.from({ length: 4 }, () => createUnit(owner, '2-0-328')));
  const weak = createUnit(opponent);
  weak.bp = 2000;
  const strong = createUnit(opponent, '1-0-009');
  opponent.field.push(weak, strong);
  await core.drive(owner, createUnit(owner, '2-0-328'));
  expect(opponent.trash).toContain(weak);
  expect(opponent.trash).toContain(strong);
});

test('クシナダとアネモネの永続効果は重複せず、紫ゲージは3で止まる', async () => {
  const { core, owner, opponent, resolve } = setup();
  const enemy = createUnit(opponent);
  opponent.field.push(enemy);
  const anemone = createUnit(owner, '2-0-123');
  await core.drive(owner, anemone);
  await core.drive(owner, createUnit(owner, 'PR-099'));
  owner.purple = 2;
  await resolve('turnEnd', owner);
  await resolve('turnEnd', owner);
  expect(owner.purple).toBe(3);
  expect(enemy.hasKeyword('進化禁止')).toBe(true);
  expect(anemone.currentBP).toBe(anemone.bp + 2000);
});

test('ジンニーヤは敵を拘束し、起動で双方のBPを一時的に上げる', async () => {
  const { core, owner, opponent, resolve } = setup();
  const mage = createUnit(owner, '2-3-116');
  const enemy = createUnit(opponent);
  opponent.field.push(enemy);
  await core.drive(owner, mage);
  expect(enemy.hasKeyword('進化禁止')).toBe(true);
  expect(enemy.hasKeyword('撤退禁止')).toBe(true);
  expect(enemy.delta.find(d => d.effect.type === 'death')?.count).toBe(1);
  await resolve('boot', owner, mage);
  for (const unit of [mage, enemy]) expect(unit.currentBP).toBe(unit.bp + 2000);
  await resolve('turnEnd', owner);
  for (const unit of [mage, enemy]) expect(unit.currentBP).toBe(unit.bp);
});

test('キサラギは敵の攻撃でクロックアップし、レベル3で敵を手札に戻す', async () => {
  const { owner, opponent, resolve } = setup();
  const mage = createUnit(owner, 'PR-163');
  owner.field.push(mage);
  const enemy = createUnit(opponent);
  opponent.field.push(enemy);
  await resolve('attack', opponent, enemy);
  expect(enemy.active).toBe(false);
  expect(mage.lv).toBe(2);
  await resolve('attack', opponent, enemy);
  expect(opponent.hand).toContain(enemy);
});

test('ネビロスは味方に貫通を与え、CPを支払える時だけ勝者の行動権を回復する', async () => {
  const { core, owner, opponent, resolve } = setup();
  const mage = createUnit(owner, 'SP-048');
  const ally = createUnit(owner);
  owner.field.push(ally);
  await core.drive(owner, mage);
  expect(mage.hasKeyword('不屈')).toBe(true);
  expect(ally.hasKeyword('貫通')).toBe(true);
  const loser = createUnit(opponent);
  for (const cp of [0, 1]) {
    owner.cp.current = cp;
    ally.active = false;
    await resolve('win', loser, ally);
    expect(owner.cp.current).toBe(0);
    expect(ally.active).toBe(cp === 1);
  }
});

test('イシュタルは補正込みのBPを相手の基本BPにする', async () => {
  const { core, owner, opponent, resolve } = setup();
  const mage = createUnit(owner, '2-3-018');
  const enemy = createUnit(opponent, '1-0-009');
  owner.field.push(mage);
  opponent.field.push(enemy);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.modifyBP(stack, mage, mage, 1000, { event: 'turnEnd', count: 1 });
  await resolve('boot', owner, mage);
  expect(mage.bp).toBe(6000);
  expect(enemy.bp).toBe(3000);
});

test('ロキが回収したトリガーをアメノホアカリが捨てて敵2体の行動権を消費する', async () => {
  const { core, owner, opponent, resolve } = setup();
  const trigger = new Trigger(owner, '1-0-053');
  owner.trash.push(trigger);
  const loki = createUnit(owner, '2-0-108');
  await core.drive(owner, loki);
  expect(owner.hand).toContain(trigger);
  const blocker = createUnit(owner, '1-3-109');
  owner.field.push(blocker);
  const attacker = createUnit(opponent);
  opponent.field.push(attacker, createUnit(opponent), createUnit(opponent));
  await resolve('playerAttack', loki, opponent);
  expect(attacker.hasKeyword('呪縛')).toBe(true);
  await resolve('block', attacker, blocker);
  expect(owner.trash).toContain(trigger);
  expect(blocker.currentBP).toBe(blocker.bp + 1000);
  expect(opponent.field.filter(unit => !unit.active)).toHaveLength(2);
});

test('ヘカテーとピクシーは自ターン開始時のみ強化し、オルトロスは偶数ラウンドに破壊する', async () => {
  const { core, owner, opponent, resolve } = setup();
  const ally = createUnit(owner, '1-1-014');
  owner.field.push(ally, createUnit(owner, '1-2-054'), createUnit(owner, '1-4-019'));
  const base = ally.bp;
  await resolve('turnStart', opponent);
  expect(ally.bp).toBe(base);
  await resolve('turnStart', owner);
  expect(ally.lv).toBe(2);
  expect(ally.bp).toBe((ally.catalog.bp?.[1] ?? 0) + 2000);
  const enemy = createUnit(opponent);
  enemy.lv = 2;
  opponent.field.push(enemy);
  core.round = 1;
  await resolve('turnEnd', owner);
  expect(opponent.field).toContain(enemy);
  core.round = 2;
  await resolve('turnEnd', owner);
  expect(opponent.trash).toContain(enemy);
});

test('アリエスは黄と青の両効果を発動し、ハスラーレディは味方の魔導士に盾を付与する', async () => {
  const { core, owner, opponent } = setup();
  const enemy = createUnit(opponent);
  opponent.field.push(enemy);
  const blue = createUnit(owner, '1-1-014');
  owner.field.push(blue, createUnit(owner, '1-3-109'));
  const aries = createUnit(owner, '1-4-001');
  await core.drive(owner, aries);
  expect(enemy.hasKeyword('沈黙')).toBe(true);
  expect(aries.hasKeyword('次元干渉')).toBe(true);
  await core.drive(owner, createUnit(owner, '2-0-322'));
  expect(blue.hasKeyword('秩序の盾')).toBe(true);
});

test('マリーナはブロックで緑のインターセプトを引き、マッドシスターはレベル2の戦闘相手を破壊する', async () => {
  const { owner, opponent, resolve } = setup();
  const marina = createUnit(owner, '2-0-118');
  const sister = createUnit(opponent, '1-1-052');
  const green = new Intercept(owner, '1-0-095');
  owner.deck.push(new Intercept(owner, '1-0-077'), green);
  owner.field.push(marina);
  opponent.field.push(sister);
  await resolve('block', sister, marina);
  expect(owner.hand).toContain(green);
  await resolve('battle', sister, marina);
  expect(owner.trash).toContain(marina);
});

test('シャンテと軍将ヘカテーの基本BP増減は自身と対象に別々に適用される', async () => {
  const { core, owner, opponent } = setup();
  const ally = createUnit(owner);
  const mage = createUnit(owner, 'PR-066');
  owner.field.push(ally, mage);
  const base = mage.bp;
  const chante = createUnit(owner, '2-1-116');
  chante.lv = 2;
  await core.drive(owner, chante);
  expect(mage.bp).toBe(base + 2000);
  await core.drive(opponent, createUnit(opponent));
  expect(ally.bp).toBe(7000);
  expect(mage.bp).toBe(base + 1000);
});

test('バーンソーサラーは場と捨札を別々に数え、天草は捨札を選んで回収する', async () => {
  const { core, owner, opponent, autoResponder } = setup();
  const enemy = createUnit(opponent, '1-0-009');
  opponent.field.push(enemy);
  const burn = createUnit(owner, '1-4-205');
  const amakusa = createUnit(owner, 'PR-007');
  owner.field.push(amakusa);
  owner.trash.push(createUnit(owner, '1-1-014'));
  await core.drive(owner, burn);
  expect(enemy.currentBP).toBe(4000);
  for (const unit of [burn, amakusa]) {
    const stack = new Stack({ type: '_messageReceived', source: opponent, core });
    autoResponder.setHandler('card', () => [burn.id]);
    Effect.break(stack, enemy, unit);
    await stack.resolve(core);
  }
  expect(enemy.currentBP).toBe(2000);
  expect(owner.hand).toContain(burn);
});
