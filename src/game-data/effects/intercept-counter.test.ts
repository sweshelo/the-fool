import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');

prepareInterceptTests();

test('勇者の号令は行動済みの味方がいるときだけ回復し基本BPを上げる', async () => {
  const { owner, opponent, own, other, resolve, endTurn } = setupIntercept(
    '2-0-061',
    '1-3-030',
    '1-0-009',
    false
  );
  await resolve('attack', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  const unit = createUnit(owner, '1-3-030');
  owner.field.push(unit);
  unit.active = false;
  await resolve('attack', opponent, other);
  expect(unit.active).toBe(true);
  await endTurn();
  expect(unit.bp).toBe(7000);
  expect(own.bp).toBe(5000);
});

for (const lv of [1, 2, 3]) {
  test('不撓不屈 Lv' + lv + ' の単体・全体とターン終了時のBP', async () => {
    const { owner, opponent, own, other, card, resolve, endTurn } = setupIntercept(
      '2-3-044',
      '1-3-030',
      '1-0-009',
      false
    );
    const unit = createUnit(owner, '1-3-030');
    owner.field.push(unit);
    card.lv = lv;
    own.active = false;
    unit.active = false;
    await resolve('attack', opponent, other);
    expect(own.active).toBe(true);
    expect(unit.active).toBe(lv >= 2);
    expect(own.currentBP).toBe(lv === 1 ? 6000 : 8000);
    expect(unit.currentBP).toBe(lv === 1 ? 5000 : 8000);
    await endTurn();
    expect([own.currentBP, unit.currentBP]).toEqual([5000, 5000]);
  });
}

for (const life of [1, 2, 3]) {
  test(
    'ラストチャンスはライフ' + life + 'でダメージを切り替え、自傷でゲージを増やさない',
    async () => {
      const { owner, opponent, other, resolve } = setupIntercept(
        '2-1-037',
        '1-1-002',
        '1-0-007',
        false
      );
      owner.life.current = life;
      owner.joker.gauge = 20;
      await resolve('attack', opponent, other);
      expect(owner.life.current).toBe(life === 1 ? 1 : life - 1);
      expect(owner.joker.gauge).toBe(20);
      if (life === 1) expect(opponent.trash).toEqual([other]);
      else expect(other.currentBP).toBe(1000);
    }
  );
}

test('ブービートラップは相手の場が3体以上になると全敵の基本BPを下げる', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept(
    '2-1-144',
    '1-3-030',
    '1-0-009',
    false
  );
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await resolve('attack', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await resolve('attack', opponent, other);
  expect(opponent.field.map(unit => unit.bp)).toEqual([4000, 4000, 4000]);
  expect(own.bp).toBe(5000);
});

test('鎮圧の森は味方の攻撃と相手CP0を見送り、CPを0未満にしない', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept(
    '1-3-269',
    '1-3-030',
    '1-0-009',
    false
  );
  opponent.cp.current = 1;
  await resolve('attack', owner, own);
  opponent.cp.current = 0;
  await resolve('attack', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  opponent.cp.current = 1;
  await resolve('attack', opponent, other);
  expect(opponent.cp.current).toBe(0);
  expect(owner.trigger).toHaveLength(0);
});
