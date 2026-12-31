import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

for (const lv of [1, 2, 3]) {
  test(
    'デス・ハンズ Lv' + lv + ' はLv1なら加護を持つ攻撃者、Lv2以上なら選択できる敵を破壊',
    async () => {
      const { core, owner, other, opponent, card, resolve } = setupIntercept(
        '2-3-043',
        '1-0-036',
        '1-0-009',
        false
      );
      const unit = createUnit(opponent, '1-1-002');
      opponent.field.push(unit);
      card.lv = lv;
      Effect.keyword(
        new Stack({ type: '_messageReceived', source: opponent, core }),
        other,
        other,
        '加護'
      );
      await resolve('playerAttack', other, owner);
      expect(opponent.trash).toEqual([lv === 1 ? other : unit]);
    }
  );
}
test('眠りの森とメルトロストは被弾時だけ敵全体にキーワードを与える', async () => {
  for (const id of ['1-4-062', '2-0-346']) {
    const { own, owner, other, opponent, resolve } = setupIntercept(
      id,
      id === '1-4-062' ? '1-0-036' : '1-0-009',
      '1-0-009',
      false
    );
    opponent.field.push(createUnit(opponent, '1-1-002'));
    await resolve('playerAttack', own, opponent);
    expect(owner.trigger).toHaveLength(1);
    await resolve('playerAttack', other, owner);
    const keyword = id === '1-4-062' ? '沈黙' : '防御禁止';
    for (const unit of opponent.field) expect(unit.hasKeyword(keyword)).toBe(true);
    expect(own.hasKeyword(keyword)).toBe(false);
  }
});

test('毒姫の誘惑は攻撃者だけを消滅させ、被弾後のライフを回復する', async () => {
  const { core, owner, other, opponent } = setupIntercept('2-0-352', '1-1-075', '1-0-009', false);
  const second = createUnit(opponent, '1-0-009');
  opponent.field.push(second);
  await core.attack(other);
  expect(owner.life.current).toBe(8);
  expect(opponent.delete).toEqual([other]);
  expect(opponent.field).toEqual([second]);
});

test('絶対者の理はLv3の味方を除きレベル1・2の味方をオーバークロックする', async () => {
  for (const lv of [1, 2]) {
    const { owner, own, other, resolve } = setupIntercept('1-2-133', '1-1-002', '1-0-009', false);
    own.lv = 3;
    await resolve('playerAttack', other, owner);
    expect(owner.trigger).toHaveLength(1);
    const unit = createUnit(owner, '1-3-030');
    unit.lv = lv;
    unit.active = false;
    owner.field.push(unit);
    await resolve('playerAttack', other, owner);
    expect(unit.overclocked).toBe(true);
    expect(unit.active).toBe(true);
    expect(unit.lv).toBe(3);
  }
});

test('燎原の火炎は味方の最高現在BPの同値から1体だけ破壊し、赤以外の両軍を焼く', async () => {
  const { owner, other, opponent, resolve } = setupIntercept(
    '1-4-248',
    '1-0-007',
    '1-0-036',
    false
  );
  owner.field.push(createUnit(owner, '1-0-007'));
  const red = createUnit(opponent, '1-0-009');
  opponent.field.push(red);
  await resolve('playerAttack', other, owner);
  expect(owner.field).toHaveLength(1);
  expect(owner.field[0]?.currentBP).toBe(7000);
  expect(other.currentBP).toBe(1000);
  expect(red.currentBP).toBe(6000);
});

test('データブレイクとセラフウィングは両軍のLv2以上にだけ適用する', async () => {
  for (const id of ['1-2-070', '1-2-084']) {
    const { owner, own, other, opponent, resolve } = setupIntercept(
      id,
      '1-1-075',
      '1-0-009',
      false
    );
    await resolve('playerAttack', other, owner);
    expect(owner.trigger).toHaveLength(1);
    own.lv = 2;
    other.lv = 3;
    const low = createUnit(owner, '1-3-030');
    owner.field.push(low);
    await resolve('playerAttack', other, owner);
    expect(owner.field).toContain(low);
    expect(low.bp).toBe(5000);
    if (id === '1-2-070') expect([own.bp, other.bp]).toEqual([2000, 3000]);
    else {
      expect(owner.hand).toEqual([own]);
      expect(opponent.hand).toEqual([other]);
    }
  }
});

test('対空ミサイルは無条件のブロック不可とコスト指定の次元干渉をどちらも破壊', async () => {
  const { core, owner, other, opponent, resolve } = setupIntercept(
    '1-4-043',
    '1-1-075',
    '1-0-009',
    false
  );
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  const limited = createUnit(opponent, '1-0-009');
  const normal = createUnit(opponent, '1-0-009');
  opponent.field.push(limited, normal);
  Effect.keyword(stack, other, other, '次元干渉', { condition: () => true });
  Effect.keyword(stack, limited, limited, '次元干渉', { cost: 3 });
  await resolve('playerAttack', other, owner);
  expect(opponent.field).toEqual([normal]);
});

for (const life of [4, 5]) {
  test(
    'シャイニングアローはライフ' + life + 'からの被弾後に条件を判定し、コスト3以下だけを消滅',
    async () => {
      const { core, owner, own, other, opponent } = setupIntercept(
        '1-2-088',
        '1-1-075',
        '1-0-009',
        false
      );
      const high = createUnit(opponent, '1-0-007');
      opponent.field.push(high);
      owner.life.current = life;
      await core.attack(other);
      expect(owner.life.current).toBe(life - 1);
      expect(owner.delete.includes(own)).toBe(life === 4);
      expect(opponent.delete.includes(other)).toBe(life === 4);
      expect(opponent.field).toContain(high);
    }
  );
}
