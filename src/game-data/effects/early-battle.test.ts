import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit } = await import('@/package/core/testing');
const { Intercept, Trigger } = await import('@/package/core/class/card');
prepareInterceptTests();

for (const attacking of [true, false])
  test(
    'パワーショーテージ・開戦指示・一騎打ちは攻守に関係なく対象と期限を区別 ' + attacking,
    async () => {
      const { owner, own, other, battle, endTurn } = setupIntercept(
        '1-0-065',
        '1-0-009',
        '1-0-009',
        attacking
      );
      const ally = createUnit(owner, '1-0-009');
      owner.field.push(ally);
      await battle();
      expect(other.currentBP).toBe(4000);
      expect(own.currentBP).toBe(6000);
      owner.cp.current = 2;
      owner.trigger.push(new Intercept(owner, '1-0-066'), new Intercept(owner, '1-0-067'));
      await battle();
      expect(own.currentBP).toBe(8000);
      expect(ally.currentBP).toBe(7000);
      await endTurn();
      expect(own.currentBP).toBe(7000);
      expect(ally.currentBP).toBe(6000);
      expect(other.currentBP).toBe(6000);
    }
  );
test('戦友との約束はライフ満タン時、リミッター解放は手札なしで消費しない', async () => {
  const { owner, own, battle } = setupIntercept('1-0-070', '1-0-009', '1-0-009');
  owner.trigger.push(new Intercept(owner, '1-0-072'));
  owner.cp.current = 4;
  await battle();
  expect(owner.trigger).toHaveLength(2);
  owner.life.current -= 2;
  await battle();
  expect(own.currentBP).toBe(8000);
  owner.hand.push(createUnit(owner), createUnit(owner));
  await battle();
  expect(owner.hand).toHaveLength(0);
  expect(owner.trash).toHaveLength(4);
  expect(own.currentBP).toBe(13000);
});
for (const attacking of [true, false])
  test('悪の覚醒とライトシールドは攻守を区別 ' + attacking, async () => {
    const { owner, own, battle } = setupIntercept('1-0-081', '1-0-009', '1-0-009', attacking);
    owner.field.push(createUnit(owner, '1-1-075'));
    owner.trigger.push(new Intercept(owner, '1-1-033'));
    owner.cp.current = 4;
    await battle();
    expect(own.currentBP).toBe(9000);
    expect(owner.trigger.map(c => c.catalogId)).toEqual([attacking ? '1-1-033' : '1-0-081']);
  });
test('アースクエイクは敵全体のみ、ダーク・アーマーは戦闘中の味方だけを強化して自傷', async () => {
  const { owner, opponent, own, other, battle } = setupIntercept('1-0-082', '1-0-009', '1-0-009');
  const ally = createUnit(owner, '1-0-038'),
    enemy = createUnit(opponent, '1-0-009');
  owner.field.push(ally);
  opponent.field.push(enemy);
  await battle();
  expect(other.currentBP).toBe(4000);
  expect(enemy.currentBP).toBe(4000);
  expect(ally.currentBP).toBe(6000);
  owner.trigger.push(new Intercept(owner, '1-0-091'));
  owner.cp.current = 1;
  await battle();
  expect(owner.life.current).toBe(owner.life.max - 1);
  expect(own.currentBP).toBe(13000);
});
test('強者の風格と不滅の盾はライフ3、セコンドは味方2体で発動', async () => {
  const { owner, own, battle } = setupIntercept('1-0-127', '1-0-009', '1-0-009');
  owner.trigger.push(new Trigger(owner, '1-0-120'), new Intercept(owner, '1-0-123'));
  owner.cp.current = 3;
  owner.life.current = 4;
  await battle();
  expect(owner.trigger).toHaveLength(3);
  owner.life.current = 3;
  await battle();
  expect(own.currentBP).toBe(14000);
  expect(owner.trigger).toHaveLength(1);
  owner.field.push(createUnit(owner));
  await battle();
  expect(own.currentBP).toBe(17000);
});
test('ソウルリーパーは味方攻撃時だけ相手を破壊', async () => {
  const { owner, opponent, other, own, resolve, battle } = setupIntercept(
    '1-0-137',
    '1-0-038',
    '1-0-009'
  );
  await resolve('battle', other, own);
  expect(owner.trigger).toHaveLength(1);
  await battle();
  expect(opponent.trash).toContain(other);
});
for (const id of ['1-0-001', '1-0-011'])
  test('タイマンはBPの上下に対応し龍の咆哮はドラゴン限定 ' + id, async () => {
    const { owner, other, own, battle, endTurn } = setupIntercept('1-1-064', id, '1-0-009');
    await battle();
    expect(own.currentBP).toBe(other.currentBP);
    await endTurn();
    expect(own.currentBP).toBe(own.bp);
    owner.trigger.push(new Intercept(owner, '1-1-094'));
    owner.cp.current = 4;
    await battle();
    expect(own.currentBP).toBe(own.bp + (id === '1-0-011' ? 5000 : 0));
  });
