import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';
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

test('強欲の代償は自ターン開始時に1枚だけ引き、後の登場時には発動しない', async () => {
  const { owner, opponent, resolve } = setup();
  const ally = createUnit(owner, '1-0-009');
  owner.field.push(ally);
  owner.deck.push(createUnit(owner), createUnit(owner));
  owner.joker.gauge = 40;
  owner.trigger.push(new Trigger(owner, '1-3-239'));
  await resolve('turnStart', opponent);
  expect(owner.trigger).toHaveLength(1);
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(0);
  await resolve('drive', owner, ally);
  expect(owner.hand).toHaveLength(1);
  expect(owner.joker.gauge).toBe(40);
  expect(owner.life.current).toBe(owner.life.max);
});

test('強欲の代償の登場時効果は2ドロー、ゲージ0、自傷2を維持する', async () => {
  const { core, owner, opponent, resolve } = setup();
  owner.deck.push(createUnit(owner), createUnit(owner), createUnit(owner));
  owner.joker.gauge = 40;
  owner.trigger.push(new Trigger(owner, '1-3-239'));
  await core.drive(opponent, createUnit(opponent, '1-0-009'));
  expect(owner.trigger).toHaveLength(1);
  await core.drive(owner, createUnit(owner, '1-0-009'));
  await resolve('turnStart', owner);
  expect(owner.hand).toHaveLength(2);
  expect(owner.joker.gauge).toBe(0);
  expect(owner.life.current).toBe(owner.life.max - 2);
});

test('反撃の狼煙と時の門番は被弾時だけ順に発動し、ゲージ加算ではJOKERを発動しない', async () => {
  const { owner, opponent, resolve } = setup();
  const counter = new Trigger(owner, '1-2-066');
  const gate = new Trigger(owner, '1-4-322');
  const drawn = new Trigger(owner, '1-3-239');
  owner.trigger.push(counter, gate);
  owner.deck.push(createUnit(owner), drawn);
  owner.joker.gauge = 35;
  owner.cp.current = 1;
  await resolve('playerAttack', createUnit(owner), opponent);
  expect(owner.trigger).toHaveLength(2);
  const children = spyOn(Stack.prototype, 'addChildStack');
  try {
    await resolve('playerAttack', createUnit(opponent), owner);
    expect(children.mock.calls.map(([type]) => type)).not.toContain('joker');
  } finally {
    children.mockRestore();
  }
  expect(owner.trash).toEqual([counter, gate]);
  expect(owner.cp.current).toBe(5);
  expect(owner.joker.gauge).toBe(45);
  expect(owner.hand).toEqual([drawn]);
});

test('時の門番は対象のトリガーがデッキになくても発動し、ゲージは100で止まる', async () => {
  const { owner, opponent, resolve } = setup();
  owner.trigger.push(new Trigger(owner, '1-4-322'));
  owner.joker.gauge = 95;
  owner.deck.push(createUnit(owner));
  await resolve('playerAttack', createUnit(opponent), owner);
  expect(owner.trigger).toHaveLength(0);
  expect(owner.hand).toHaveLength(0);
  expect(owner.joker.gauge).toBe(100);
});

test('呪われた財宝は味方がいない相手ターン終了時に敵全体に呪縛を与える', async () => {
  const { owner, opponent, resolve } = setup();
  owner.trigger.push(new Trigger(owner, '1-3-122'));
  await resolve('turnEnd', opponent);
  expect(owner.trigger).toHaveLength(1);
  opponent.field.push(createUnit(opponent, '1-0-009'), createUnit(opponent, '1-3-030'));
  owner.field.push(createUnit(owner, '1-0-009'));
  await resolve('turnEnd', opponent);
  expect(owner.trigger).toHaveLength(1);
  owner.field.pop();
  await resolve('turnEnd', owner);
  expect(owner.trigger).toHaveLength(1);
  await resolve('turnEnd', opponent);
  expect(opponent.field.every(unit => unit.hasKeyword('呪縛'))).toBe(true);
});

test('ファンシー・ワールドは両軍の同名カードをSP版も含めてデッキだけから消滅させる', async () => {
  const { owner, opponent, resolve } = setup();
  owner.trigger.push(new Trigger(owner, '1-2-065'));
  owner.field.push(createUnit(owner, '1-1-073'));
  opponent.field.push(createUnit(opponent, '1-0-009'));
  owner.deck.push(
    createUnit(owner, 'SP-054'),
    createUnit(owner, '1-1-073'),
    createUnit(owner, '1-0-009')
  );
  const other = createUnit(opponent, '1-3-030');
  opponent.deck.push(other, createUnit(opponent, '1-1-073'));
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  await resolve('turnStart', opponent);
  expect(owner.delete).toHaveLength(3);
  expect(owner.deck).toHaveLength(0);
  expect(opponent.delete).toHaveLength(1);
  expect(opponent.deck).toEqual([other]);
  expect(owner.field).toHaveLength(1);
  expect(opponent.field).toHaveLength(1);
});

test('ファンシー・ワールドは味方登場時に両軍の珍獣だけを破壊する', async () => {
  const { owner, opponent, resolve } = setup();
  const ally = createUnit(owner, '1-0-009');
  const enemy = createUnit(opponent, '1-0-014');
  owner.trigger.push(new Trigger(owner, '1-2-065'));
  owner.field.push(ally);
  await resolve('drive', owner, ally);
  expect(owner.trigger).toHaveLength(1);
  opponent.field.push(enemy);
  await resolve('drive', opponent, enemy);
  expect(owner.trigger).toHaveLength(1);
  const beast = createUnit(owner, '1-0-014');
  owner.field.push(beast);
  await resolve('drive', owner, beast);
  expect(owner.field).toEqual([ally]);
  expect(owner.trash).toContain(beast);
  expect(opponent.trash).toContain(enemy);
});

test('力の暴走は両軍から選べる時だけ各1体をレベルアップする', async () => {
  const { owner, opponent, resolve } = setup();
  const ally = createUnit(owner, '1-0-009');
  const enemy = createUnit(opponent, '1-0-009');
  const other = createUnit(opponent, '1-3-030');
  owner.field.push(ally);
  owner.trigger.push(new Trigger(owner, '1-2-126'));
  await resolve('turnStart', opponent);
  expect(owner.trigger).toHaveLength(1);
  opponent.field.push(enemy, other);
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  await resolve('turnStart', opponent);
  expect([ally.lv, enemy.lv, other.lv]).toEqual([2, 2, 1]);
});

test('封印の壺は加護持ちを除外し、対象がなければ発動しない', async () => {
  const { core, owner, opponent, resolve } = setup();
  const ally = createUnit(owner, '1-3-030');
  const warded = createUnit(opponent, '1-0-009');
  const target = createUnit(opponent, '1-3-030');
  owner.field.push(ally);
  opponent.field.push(warded);
  Effect.keyword(new Stack({ type: 'drive', source: opponent, core }), warded, warded, '加護');
  owner.trigger.push(new Trigger(owner, 'PR-019'));
  await resolve('drive', owner, ally);
  expect(owner.trigger).toHaveLength(1);
  opponent.field.push(target);
  await resolve('drive', owner, ally);
  expect(warded.hasKeyword('呪縛')).toBe(false);
  expect(target.hasKeyword('呪縛')).toBe(true);
});

test('エクスチェンジは両軍の登場に対応し、2枚目は1枚目の解決後のCPを参照する', async () => {
  const { owner, opponent, resolve } = setup();
  const first = new Trigger(owner, '1-4-033');
  const second = new Trigger(owner, '1-4-033');
  owner.trigger.push(first, second);
  opponent.cp.current = 1;
  await resolve('drive', opponent, createUnit(opponent, '1-0-009'));
  expect(owner.trigger).toEqual([second]);
  expect([owner.cp.current, opponent.cp.current]).toEqual([1, 0]);
  opponent.cp.current = 2;
  await resolve('drive', owner, createUnit(owner, '1-0-009'));
  expect([owner.cp.current, opponent.cp.current]).toEqual([2, 1]);
});

test('秘密の城は登場した味方にのみ基本BP+1000と3種中1つの能力を与える', async () => {
  const { core, owner, opponent, resolve } = setup();
  const ally = createUnit(owner, '1-0-009');
  owner.trigger.push(new Trigger(owner, '2-2-128'));
  await core.drive(opponent, createUnit(opponent, '1-0-009'));
  await resolve('drive', owner, ally);
  expect(owner.trigger).toHaveLength(1);
  await core.drive(owner, ally);
  await resolve('turnEnd', owner);
  expect(ally.bp).toBe(7000);
  expect(
    [ally.hasKeyword('加護'), ally.hasKeyword('固着'), ally.hasKeyword('秩序の盾')].filter(Boolean)
  ).toHaveLength(1);
});

test('生誕祭は相手の4体目の登場で発動し、手札上限を超えて引かない', async () => {
  const { core, owner, opponent } = setup();
  const max = core.room.rule.player.max.hand;
  owner.hand.push(...Array.from({ length: max - 1 }, () => createUnit(owner)));
  owner.deck.push(createUnit(owner), createUnit(owner));
  owner.trigger.push(new Trigger(owner, '1-3-038'));
  opponent.field.push(createUnit(opponent, '1-0-009'), createUnit(opponent, '1-0-009'));
  await core.drive(opponent, createUnit(opponent, '1-0-009'));
  expect(owner.trigger).toHaveLength(1);
  await core.drive(opponent, createUnit(opponent, '1-0-009'));
  expect(owner.hand).toHaveLength(max);
  expect(owner.deck).toHaveLength(1);
});
