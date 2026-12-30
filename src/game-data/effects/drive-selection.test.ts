import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';

const { System, Effect, applyEffectsToCatalog } = await import('@/game-data/effects');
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
  return { core, owner, opponent };
}

test('ヴァイス・ヘルメスは進化元の消費済み行動権を回復し、行動済みの敵だけを消滅させる', async () => {
  const { core, owner, opponent } = setup();
  const base = createUnit(owner, '1-1-075');
  base.active = false;
  owner.field.push(base);
  const active = createUnit(opponent, '1-0-009');
  const spent = createUnit(opponent, '1-3-030');
  spent.active = false;
  opponent.field.push(active, spent);
  const hermes = new Evolve(owner, 'PR-006');
  await core.drive(owner, hermes, base);
  expect(opponent.delete).toEqual([spent]);
  expect(opponent.field).toEqual([active]);
  expect(hermes.active).toBe(true);
});

test('ヴァイス・ヘルメスの行動権回復は消滅候補がいなくても適用する', async () => {
  const { core, owner } = setup();
  const base = createUnit(owner, '1-1-075');
  base.active = false;
  owner.field.push(base);
  const hermes = new Evolve(owner, 'PR-006');
  await core.drive(owner, hermes, base);
  expect(hermes.active).toBe(true);
});

test('紫電龍は基本BPにかかわらず現在BP6000以上の敵だけを破壊する', async () => {
  const { core, owner, opponent } = setup();
  const base = createUnit(owner, '1-4-020');
  owner.field.push(base);
  const below = createUnit(opponent, '1-0-009');
  const exact = createUnit(opponent, '1-3-030');
  opponent.field.push(below, exact);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.modifyBP(stack, base, below, -1000, { event: 'turnEnd', count: 1 });
  Effect.modifyBP(stack, base, exact, 1000, { event: 'turnEnd', count: 1 });
  await core.drive(owner, new Evolve(owner, 'PR-015'), base);
  expect(opponent.field).toEqual([below]);
  expect(opponent.trash).toEqual([exact]);
});

test('マルドゥークとケルビムは行動済みの敵がいなければ発動しない', async () => {
  const { core, owner, opponent } = setup();
  opponent.field.push(createUnit(opponent, '1-0-009'));
  const show = spyOn(System, 'show');
  try {
    await core.drive(owner, createUnit(owner, '1-3-011'));
    await core.drive(owner, createUnit(owner, '1-3-015'));
    expect(show).not.toHaveBeenCalled();
  } finally {
    show.mockRestore();
  }
});

test('マルドゥークは別の未行動の敵に呪縛を、ケルビムは味方に加護を与える', async () => {
  const { core, owner, opponent } = setup();
  const active = createUnit(opponent, '1-0-009');
  const spent = createUnit(opponent, '1-3-030');
  spent.active = false;
  opponent.field.push(active, spent);
  const own = createUnit(owner, '1-3-011');
  await core.drive(owner, own);
  await core.drive(owner, createUnit(owner, '1-3-015'));
  expect(active.hasKeyword('呪縛')).toBe(true);
  expect(spent.hasKeyword('呪縛')).toBe(false);
  expect(own.hasKeyword('加護')).toBe(true);
});

test('サイボーグ死兵はレベル1と加護持ちを除外しレベル2に沈黙を与える', async () => {
  const { core, owner, opponent } = setup();
  const low = createUnit(opponent, '1-0-009');
  const warded = createUnit(opponent, '1-0-009');
  const target = createUnit(opponent, '1-0-009');
  warded.lv = 3;
  target.lv = 2;
  opponent.field.push(low, warded, target);
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.keyword(stack, warded, warded, '加護');
  await core.drive(owner, createUnit(owner, '1-4-020'));
  expect(low.hasKeyword('沈黙')).toBe(false);
  expect(warded.hasKeyword('沈黙')).toBe(false);
  expect(target.hasKeyword('沈黙')).toBe(true);
});

test('ヴァイオレットはコスト2以下の対象がある時だけ自傷して消滅させ、ゲージを増やさない', async () => {
  const { core, owner, opponent } = setup();
  const expensive = createUnit(opponent, '1-0-009');
  opponent.field.push(expensive);
  owner.joker.gauge = 25;
  await core.drive(owner, createUnit(owner, '1-3-211'));
  expect(owner.life.current).toBe(owner.life.max);
  const cheap = createUnit(opponent, '1-1-002');
  opponent.field.push(cheap);
  await core.drive(owner, createUnit(owner, '1-3-211'));
  expect(owner.life.current).toBe(owner.life.max - 1);
  expect(owner.joker.gauge).toBe(25);
  expect(opponent.delete).toEqual([cheap]);
  expect(opponent.field).toEqual([expensive]);
});
