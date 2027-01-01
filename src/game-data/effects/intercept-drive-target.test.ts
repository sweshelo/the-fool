import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Trigger, Evolve } = await import('@/package/core/class/card');

prepareInterceptTests();

for (const lv of [1, 2, 3]) {
  test('封札の聖王具はLv' + lv + 'で基本BPの低下量と追加効果を切り替える', async () => {
    const { owner, opponent, other, resolve, endTurn } = setupIntercept(
      '1-2-150',
      '1-3-030',
      '1-0-009',
      false
    );
    owner.deck.push(createUnit(owner));
    other.lv = lv;
    await resolve('drive', opponent, other);
    expect(owner.hand).toHaveLength(lv === 3 ? 1 : 0);
    if (lv === 3) expect(opponent.trash).toContain(other);
    else {
      expect(other.bp).toBe(4000);
      expect(other.hasKeyword('攻撃禁止')).toBe(true);
      await endTurn();
      expect(other.hasKeyword('攻撃禁止')).toBe(false);
      expect(other.bp).toBe(4000);
    }
  });
  test('封札の煌浄光はLv' + lv + 'で呪縛とトリガードローか消滅を処理する', async () => {
    const { owner, opponent, other, resolve } = setupIntercept(
      '1-2-144',
      '1-1-075',
      '1-0-009',
      false
    );
    const draw = new Trigger(owner, '1-4-234');
    owner.deck.push(createUnit(owner), draw);
    other.lv = lv;
    await resolve('drive', opponent, other);
    expect(other.hasKeyword('呪縛')).toBe(lv !== 3);
    expect(owner.hand.includes(draw)).toBe(lv !== 3);
    expect(opponent.delete.includes(other)).toBe(lv === 3);
  });
}
for (const id of ['1-0-012', '1-0-025', '1-0-052', '1-0-013']) {
  test('繁栄の対価は通常ユニットを見送り進化' + id + 'のコストで処理する', async () => {
    const { owner, opponent, other, resolve } = setupIntercept(
      '1-4-049',
      '1-0-009',
      '1-1-002',
      false
    );
    await resolve('drive', opponent, other);
    expect(owner.trigger).toHaveLength(1);
    const evolve = new Evolve(opponent, id);
    opponent.field.push(evolve);
    await resolve('drive', opponent, evolve);
    expect(opponent.trash.includes(evolve)).toBe(id === '1-0-012');
    expect(opponent.hand.includes(evolve)).toBe(id === '1-0-025' || id === '1-0-052');
    expect(opponent.field.includes(evolve)).toBe(id === '1-0-013');
  });
}
test('ブルーホールは敵がLv2で登場したら手札のLv2以上の通常・進化ユニットだけを捨てる', async () => {
  const { owner, opponent, other, resolve } = setupIntercept(
    '1-4-061',
    '1-0-036',
    '1-0-009',
    false
  );
  const low = createUnit(opponent);
  const high = createUnit(opponent);
  const evolve = new Evolve(opponent, '1-0-025');
  const trigger = new Trigger(opponent, '1-4-234');
  high.lv = 2;
  evolve.lv = 3;
  trigger.lv = 2;
  opponent.hand.push(low, high, evolve, trigger);
  await resolve('drive', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  other.lv = 2;
  await resolve('drive', opponent, other);
  expect(opponent.hand).toEqual([low, trigger]);
  expect(opponent.trash).toEqual([high, evolve]);
});

test('霹靂の調べとスリングショットは登場した敵の行動権を消費し、後者はコスト2だけに呪縛も与える', async () => {
  for (const id of ['2-1-041', '1-4-253']) {
    const { owner, own, opponent, other, resolve } = setupIntercept(
      id,
      '1-1-075',
      '1-0-009',
      false
    );
    await resolve('drive', owner, own);
    expect(owner.trigger).toHaveLength(1);
    await resolve('drive', opponent, other);
    expect(other.active).toBe(id === '1-4-253');
    const target = createUnit(opponent, '1-1-002');
    opponent.field.push(target);
    await resolve('drive', opponent, target);
    expect(target.active).toBe(id === '2-1-041');
    expect(target.hasKeyword('呪縛')).toBe(id === '1-4-253');
  }
});

test('死のカウントダウンは登場した敵だけにデスカウンター1を与える', async () => {
  const { opponent, other, resolve } = setupIntercept('2-3-153', '1-0-036', '1-0-009', false);
  await resolve('drive', opponent, other);
  expect(other.delta.find(d => d.effect.type === 'death')?.count).toBe(1);
});

test('死出の冥銭とポイズンリーフは敵のCPと登場個体に作用する', async () => {
  for (const id of ['1-4-259', '1-2-095']) {
    const { opponent, other, resolve } = setupIntercept(
      id,
      id === '1-4-259' ? '1-0-036' : '1-3-030',
      '1-0-009',
      false
    );
    opponent.cp.current = 1;
    await resolve('drive', opponent, other);
    if (id === '1-4-259') {
      expect(opponent.cp.current).toBe(7);
      expect(opponent.trash).toEqual([other]);
    } else {
      expect(opponent.cp.current).toBe(0);
      expect(other.bp).toBe(4000);
    }
  }
});

test('ブラックホールと撹乱戦術は登場した敵のみに作用し、離れた個体には反応しない', async () => {
  for (const id of ['1-2-080', '1-3-251']) {
    const { owner, opponent, other, resolve } = setupIntercept(id, '1-1-002', '1-0-009', false);
    await resolve('drive', opponent, createUnit(opponent, '1-1-002'));
    expect(owner.trigger).toHaveLength(1);
    const unit = createUnit(opponent, '1-0-007');
    opponent.field.push(unit);
    await resolve('drive', opponent, unit);
    expect(opponent.trash.includes(unit)).toBe(id === '1-2-080');
    expect(unit.hasKeyword('防御禁止')).toBe(id === '1-3-251');
    expect(other.currentBP).toBe(6000);
  }
});

for (const count of [2, 3]) {
  test('緊急措置は手札' + count + '枚で敵を破壊できたときだけ追加ダメージ', async () => {
    const { owner, opponent, other, resolve } = setupIntercept(
      '2-1-136',
      '1-1-002',
      '1-0-001',
      false
    );
    for (let i = 0; i < count; i++) owner.hand.push(createUnit(owner));
    await resolve('drive', opponent, other);
    expect(opponent.life.current).toBe(count === 3 ? 7 : 8);
    expect(opponent.trash.includes(other)).toBe(count === 3);
  });
}
