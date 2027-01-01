import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Intercept, Evolve } = await import('@/package/core/class/card');

prepareInterceptTests();

for (const attacking of [true, false]) {
  const role = attacking ? '攻撃' : '防御';
  for (const level of [1, 2, 3]) {
    test(
      role + '時の闇取引 Lv' + level + 'は戦闘中の味方だけを強化し、レベルに応じて引く',
      async () => {
        const { owner, opponent, own, other, card, battle, endTurn } = setupIntercept(
          '1-3-245',
          '1-3-030',
          '1-0-009',
          attacking
        );
        card.lv = level;
        owner.deck.push(createUnit(owner));
        opponent.deck.push(createUnit(opponent));
        await battle();
        expect(owner.hand).toHaveLength(level === 1 ? 0 : 1);
        expect(opponent.hand).toHaveLength(level === 3 ? 0 : 1);
        expect(own.currentBP).toBe(8000);
        expect(other.currentBP).toBe(6000);
        await endTurn();
        expect(own.currentBP).toBe(5000);
      }
    );
  }
  test(role + '時のスピリットアックスは残りライフ分だけターン中のBPを上げる', async () => {
    const { owner, own, battle, endTurn } = setupIntercept(
      '1-3-270',
      '1-3-030',
      '1-0-009',
      attacking
    );
    owner.life.current = 3;
    await battle();
    expect(own.currentBP).toBe(8000);
    await endTurn();
    expect(own.currentBP).toBe(5000);
  });
  test(
    role + '時の勇者の精神は通常ドローと一時強化、ナギの心眼は進化も含めた援軍と恒久強化',
    async () => {
      for (const id of ['2-0-138', 'PR-129']) {
        const { owner, own, battle, endTurn } = setupIntercept(id, '1-3-030', '1-0-009', attacking);
        const first = new Intercept(owner, '1-0-074');
        const unit = new Evolve(owner, '1-0-025');
        owner.deck.push(first, unit);
        await battle();
        const nagi = id === 'PR-129';
        expect(owner.hand).toEqual([nagi ? unit : first]);
        expect(own.currentBP).toBe(nagi ? 6000 : 7000);
        await endTurn();
        expect(own.hasKeyword('不屈')).toBe(nagi);
        expect(own.currentBP).toBe(nagi ? 6000 : 5000);
      }
    }
  );
  test(role + '時の突進は戦闘ユニットの種族を問わず珍獣だけを強化する', async () => {
    const { owner, own, battle, endTurn } = setupIntercept(
      'PR-012',
      '1-3-030',
      '1-0-009',
      attacking
    );
    await battle();
    expect(owner.trigger).toHaveLength(1);
    const beast = createUnit(owner, '1-0-019');
    owner.field.push(beast);
    await battle();
    expect(own.currentBP).toBe(5000);
    expect(beast.currentBP).toBe(7000);
    await endTurn();
    expect(beast.currentBP).toBe(4000);
  });
  test(
    role +
      '時のリーダーシップと大猿帝の咆哮は全味方を一時強化し、電磁パルス兵器は全敵の基本BPを下げる',
    async () => {
      for (const id of ['1-2-097', 'PR-082', '2-0-143']) {
        const { owner, opponent, battle, endTurn } = setupIntercept(
          id,
          '1-3-030',
          '1-0-009',
          attacking
        );
        owner.field.push(createUnit(owner, '1-1-002'));
        opponent.field.push(createUnit(opponent, '1-0-009'));
        await battle();
        const bp = id === '1-2-097' ? 7000 : id === 'PR-082' ? 8000 : 5000;
        expect(owner.field.map(unit => unit.currentBP)).toEqual([bp, bp]);
        await endTurn();
        expect(owner.field.map(unit => unit.currentBP)).toEqual([5000, 5000]);
        const enemyBP = id === '2-0-143' ? 4000 : 6000;
        expect(opponent.field.map(unit => unit.bp)).toEqual([enemyBP, enemyBP]);
      }
    }
  );
}

test('スピリットアックスは無傷と相手の登場を見送り、味方の登場時に失ったライフ分の基本BPを上げる', async () => {
  const { owner, opponent, own, other, resolve, endTurn } = setupIntercept(
    '1-3-270',
    '1-3-030',
    '1-0-009'
  );
  await resolve('drive', owner, own);
  owner.life.current = 3;
  await resolve('drive', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  await resolve('drive', owner, own);
  await endTurn();
  expect(own.bp).toBe(10000);
});

test('大猿帝の咆哮は味方の獣の登場時だけ、登場した獣も数えて敵全体にダメージを与える', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('PR-082', '1-3-030', '1-0-001');
  await resolve('drive', owner, own);
  await resolve('drive', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  const beast = createUnit(owner, '1-0-001');
  owner.field.push(createUnit(owner, '1-0-044'), beast);
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await resolve('drive', owner, beast);
  expect(opponent.field.map(unit => unit.currentBP)).toEqual([1000, 4000]);
});
