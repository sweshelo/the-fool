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

test('タイムブレイク・暗殺部隊・マネーゲームは味方のプレイヤーアタック成功時だけ発動', async () => {
  const { owner, opponent, resolve } = setup();
  const own = createUnit(owner, '1-0-009'),
    other = createUnit(opponent, '1-0-009');
  owner.field.push(own);
  opponent.field.push(other);
  owner.cp.current = 0;
  owner.trigger.push(...['1-0-055', '1-0-058', '1-0-063'].map(id => new Trigger(owner, id)));
  await resolve('playerAttack', other, owner);
  expect(owner.trigger).toHaveLength(3);
  await resolve('playerAttack', own, opponent);
  expect(owner.cp.current).toBe(2);
  expect(other.active).toBe(false);
  expect(other.currentBP).toBe(4000);
});
test('ニードルヘルは敵に5000ダメージ、ヴァンパイアアイは伏せ札がある時だけ破壊', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-0-080', '1-0-009', '1-0-009');
  owner.trigger.push(new Intercept(owner, '1-0-130'));
  await resolve('playerAttack', own, opponent);
  expect(other.currentBP).toBe(1000);
  expect(owner.trigger).toHaveLength(1);
  opponent.trigger.push(new Trigger(opponent, '1-1-089'));
  await resolve('playerAttack', own, opponent);
  expect(opponent.trash).toHaveLength(1);
});
for (const full of [false, true])
  test('エンジェルフェザーは手札上限で捨札に送る ' + full, async () => {
    const { core, opponent, own, other, resolve } = setupIntercept('1-0-086', '1-1-075', '1-0-009');
    if (full)
      opponent.hand.push(
        ...Array.from({ length: core.room.rule.player.max.hand }, () => createUnit(opponent))
      );
    await resolve('playerAttack', own, opponent);
    expect(full ? opponent.trash : opponent.hand).toContain(other);
  });
test('解呪とチェックメイトはライフと手札を別々に減らす', async () => {
  const { owner, opponent, own, resolve } = setupIntercept('1-0-094', '1-0-038', '1-0-009');
  owner.trigger.push(new Intercept(owner, '1-0-090'));
  await resolve('playerAttack', own, opponent);
  expect(opponent.life.current).toBe(opponent.life.max - 1);
  expect(owner.trigger).toHaveLength(1);
  opponent.hand.push(createUnit(opponent));
  await resolve('playerAttack', own, opponent);
  expect(opponent.hand).toHaveLength(0);
});
test('スパイダーネットは攻撃成功、ゾーントラップは被弾で基本BPを下げる', async () => {
  const { owner, opponent, other, own, resolve } = setupIntercept('1-0-140', '1-3-030', '1-0-009');
  const enemy = createUnit(opponent, '1-0-009');
  opponent.field.push(enemy);
  opponent.cp.current = 2;
  owner.cp.current = 5;
  owner.trigger.push(new Intercept(owner, '1-1-070'));
  await resolve('playerAttack', own, opponent);
  expect(other.bp).toBe(4000);
  expect(enemy.bp).toBe(6000);
  await resolve('playerAttack', other, owner);
  expect(other.bp).toBe(3000);
  expect(enemy.bp).toBe(5000);
  expect(opponent.cp.current).toBe(0);
});
test('ダークネスは被弾でだけ敵を破壊', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept(
    '1-1-037',
    '1-0-038',
    '1-0-009',
    false
  );
  await resolve('playerAttack', own, opponent);
  expect(owner.trigger).toHaveLength(1);
  await resolve('playerAttack', other, owner);
  expect(opponent.trash).toContain(other);
});
test('台風の目は攻撃者本人を除いた両軍にダメージ', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-1-062', '1-0-009', '1-0-009');
  const ally = createUnit(owner, '1-0-009');
  owner.field.push(ally);
  await resolve('playerAttack', own, opponent);
  expect(own.currentBP).toBe(6000);
  expect(ally.currentBP).toBe(3000);
  expect(other.currentBP).toBe(3000);
});
test('白き調和は両軍の黄属性だけを残す', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept(
    '1-1-096',
    '1-1-075',
    '1-0-009',
    false
  );
  const yellow = createUnit(opponent, '1-1-075');
  opponent.field.push(yellow);
  owner.field.push(createUnit(owner, '1-0-009'));
  await resolve('playerAttack', other, owner);
  expect(owner.field).toEqual([own]);
  expect(opponent.field).toEqual([yellow]);
});
