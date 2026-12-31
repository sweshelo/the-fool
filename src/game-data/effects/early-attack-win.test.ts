import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept, Trigger } = await import('@/package/core/class/card');
prepareInterceptTests();

function setup() {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  const owner = core.getTurnPlayer();
  const opponent = owner.opponent;
  const resolve = (
    type: InstanceType<typeof Stack>['type'],
    source: InstanceType<typeof Stack>['source'],
    target?: InstanceType<typeof Stack>['target']
  ) => new Stack({ type, source, target, core }).resolve(core);
  return { core, owner, opponent, autoResponder, resolve };
}

test('攻撃宣言後のトリガーは味方だけを強化し、コンビネーションアタックは2体必要', async () => {
  const { owner, opponent, resolve } = setup();
  const own = createUnit(owner, '1-0-009'),
    other = createUnit(opponent, '1-0-009');
  owner.field.push(own);
  opponent.field.push(other);
  owner.trigger.push(new Trigger(owner, '1-0-053'), new Trigger(owner, '1-0-117'));
  await resolve('attack', opponent, other);
  expect(owner.trigger).toHaveLength(2);
  await resolve('attack', owner, own);
  expect(own.currentBP).toBe(9000);
  expect(owner.trigger).toHaveLength(1);
  owner.field.push(createUnit(owner));
  await resolve('attack', owner, own);
  expect(own.currentBP).toBe(13000);
  await resolve('turnEnd', owner);
  expect(own.currentBP).toBe(6000);
});
test('疑惑のロシアンルーレットの上昇値は指定の3通りのいずれか', async () => {
  const { owner, resolve } = setup();
  const unit = createUnit(owner, '1-0-009');
  owner.field.push(unit);
  owner.trigger.push(new Trigger(owner, '1-0-059'));
  await resolve('attack', owner, unit);
  expect([1000, 3000, 4000]).toContain(unit.currentBP - unit.bp);
});
test('勝利した側だけがCP・ドロー・ダメージの効果を得る', async () => {
  const { owner, own, other, resolve } = setupIntercept('1-0-073', '1-0-009', '1-0-009');
  owner.cp.current = 3;
  owner.deck.push(createUnit(owner), createUnit(owner));
  owner.trigger.push(new Trigger(owner, '1-0-060'), new Intercept(owner, '1-0-075'));
  await resolve('win', own, other);
  expect(owner.trigger).toHaveLength(3);
  await resolve('win', other, own);
  expect(owner.cp.current).toBe(2);
  expect(owner.hand).toHaveLength(2);
  expect(other.currentBP).toBe(3000);
});
test('ダインスレイフは相手の伏せ札がなければ使えない', async () => {
  const { owner, opponent, own, resolve } = setupIntercept('1-0-079', '1-0-009', '1-0-009');
  await resolve('attack', owner, own);
  expect(owner.trigger).toHaveLength(1);
  opponent.trigger.push(new Trigger(opponent, '1-1-089'));
  await resolve('attack', owner, own);
  expect(opponent.trigger).toHaveLength(0);
});
for (const [id, lv] of new Map([
  ['1-0-089', 2],
  ['1-0-135', 3],
])) {
  test(id + ' は対象のレベル下限を満たすと破壊する', async () => {
    const { owner, opponent, own, other, resolve } = setupIntercept(id, '1-0-038', '1-0-009');
    other.lv = lv - 1;
    await resolve('attack', owner, own);
    expect(owner.trigger).toHaveLength(1);
    other.lv = lv;
    await resolve('attack', owner, own);
    expect(opponent.trash).toContain(other);
  });
}
test('タイタンの鉄鎖は攻撃、類まれなる指揮者はブロックで敵の行動権を消費', async () => {
  const { owner, own, other, resolve } = setupIntercept('1-0-085', '1-1-075', '1-0-009');
  owner.trigger.push(new Intercept(owner, '1-1-034'));
  owner.cp.current = 3;
  await resolve('attack', owner, own);
  expect(other.active).toBe(false);
  expect(owner.trigger).toHaveLength(1);
  other.active = true;
  await resolve('block', other, own);
  expect(other.active).toBe(false);
});
test('逆転の大竜巻は相手の攻撃で味方全体を回復', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept(
    '1-0-100',
    '1-3-030',
    '1-0-009',
    false
  );
  const ally = createUnit(owner);
  owner.field.push(ally);
  own.active = false;
  ally.active = false;
  await resolve('attack', opponent, other);
  expect(own.active).toBe(true);
  expect(ally.active).toBe(true);
});
test('ホークアイ・ショットは強制防御をターン終了まで与えて1枚引く', async () => {
  const { owner, own, other, resolve, endTurn } = setupIntercept('1-1-039', '1-3-030', '1-0-009');
  owner.deck.push(createUnit(owner));
  await resolve('attack', owner, own);
  expect(other.hasKeyword('強制防御')).toBe(true);
  expect(owner.hand).toHaveLength(1);
  await endTurn();
  expect(other.hasKeyword('強制防御')).toBe(false);
});
