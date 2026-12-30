import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';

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
  return { core, owner, opponent };
}

for (const level of [1, 2, 3]) {
  test('ファイアウォーリア Lv' + level + ' は加護を含む敵全体だけにダメージを与える', async () => {
    const { core, owner, opponent } = setup();
    const self = createUnit(owner, '2-1-002');
    self.lv = level;
    const own = createUnit(owner, '1-0-009');
    const first = createUnit(opponent, '1-0-009');
    const warded = createUnit(opponent, '1-0-009');
    owner.field.push(own);
    opponent.field.push(first, warded);
    const stack = new Stack({ type: '_messageReceived', source: opponent, core });
    Effect.keyword(stack, warded, warded, '加護');
    await core.drive(owner, self);
    const remaining = level === 1 ? 5000 : 4000;
    expect([first.currentBP, warded.currentBP]).toEqual([remaining, remaining]);
    expect(own.currentBP).toBe(6000);
  });

  test('ポクポ仮面 Lv' + level + ' は加護持ちを除く1体だけにダメージを与える', async () => {
    const { core, owner, opponent } = setup();
    const self = createUnit(owner, '2-1-001');
    self.lv = level;
    const warded = createUnit(opponent, '1-0-009');
    const target = createUnit(opponent, '1-0-009');
    const other = createUnit(opponent, '1-0-009');
    opponent.field.push(warded, target, other);
    const stack = new Stack({ type: '_messageReceived', source: opponent, core });
    Effect.keyword(stack, warded, warded, '加護');
    await core.drive(owner, self);
    expect(target.currentBP).toBe(level === 1 ? 4000 : 1000);
    expect([warded.currentBP, other.currentBP]).toEqual([6000, 6000]);
  });
}

test('ダメージを与える敵がいない場合は効果を表示しない', async () => {
  const { core, owner } = setup();
  const show = spyOn(System, 'show');
  try {
    for (const id of ['2-1-002', '2-1-001', '2-2-001'])
      await core.drive(owner, createUnit(owner, id));
    expect(show).not.toHaveBeenCalled();
  } finally {
    show.mockRestore();
  }
});

test('バーニングロイドの付与直後に1000ダメージが一度だけ倍化される', async () => {
  const { core, owner, opponent } = setup();
  const target = createUnit(opponent, '1-0-009');
  opponent.field.push(target);
  await core.drive(owner, createUnit(owner, '2-2-001'));
  expect(target.hasKeyword('オーバーヒート')).toBe(true);
  expect(target.currentBP).toBe(4000);
});

test('バーニングロイドは秩序の盾があってもオーバーヒートを付与し、ダメージだけ防がれる', async () => {
  const { core, owner, opponent } = setup();
  const target = createUnit(opponent, '1-0-009');
  opponent.field.push(target);
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.keyword(stack, target, target, '秩序の盾');
  await core.drive(owner, createUnit(owner, '2-2-001'));
  expect(target.hasKeyword('オーバーヒート')).toBe(true);
  expect(target.currentBP).toBe(6000);
});

for (const [id, cost] of new Map([
  ['1-1-002', 2],
  ['1-0-009', 3],
])) {
  test(
    '牙忍・オルトロスはコスト' + cost + 'の敵の行動権を消費し、コストに応じた領域に移る',
    async () => {
      const { core, owner, opponent } = setup();
      const orthrus = createUnit(owner, '2-2-106');
      await core.drive(owner, orthrus);
      await core.drive(owner, createUnit(owner, id));
      expect(owner.field).toContain(orthrus);
      const target = createUnit(opponent, id);
      await core.drive(opponent, target);
      expect(target.active).toBe(false);
      expect(owner.hand.includes(orthrus)).toBe(cost === 2);
      expect(owner.trash.includes(orthrus)).toBe(cost === 3);
    }
  );
}

test('夢幻のアリエルは敵の登場時だけ自身を破壊して登場した敵に5000ダメージ', async () => {
  const { core, owner, opponent } = setup();
  const ariel = createUnit(owner, '2-2-101');
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  await core.drive(owner, ariel);
  await core.drive(owner, createUnit(owner, '1-0-009'));
  expect(owner.field).toContain(ariel);
  const target = createUnit(opponent, '1-0-009');
  await core.drive(opponent, target);
  expect(owner.trash).toContain(ariel);
  expect(target.currentBP).toBe(1000);
  expect(other.currentBP).toBe(6000);
});

test('先に登場した敵が破壊されていれば、後続の登場反応は同じ敵に作用しない', async () => {
  const { core, owner, opponent } = setup();
  const ariel = createUnit(owner, '2-2-101');
  const orthrus = createUnit(owner, '2-2-106');
  owner.field.push(ariel, orthrus);
  const target = createUnit(opponent, '1-1-002');
  await core.drive(opponent, target);
  expect(opponent.trash).toContain(target);
  expect(owner.trash).toContain(ariel);
  expect(owner.field).toEqual([orthrus]);
});
