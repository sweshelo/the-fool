import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

for (const attacking of [true, false]) {
  const role = attacking ? '攻撃' : '防御';
  test(role + '時の呉越同舟は複数種族を展開し、同じ種族を1回だけ数える', async () => {
    const { owner, own, battle, endTurn } = setupIntercept(
      '1-4-265',
      '1-3-030',
      '1-0-009',
      attacking
    );
    owner.field.push(createUnit(owner, '1-1-073'), createUnit(owner, '1-0-010'));
    await battle();
    expect(own.currentBP).toBe(9500);
    await endTurn();
    expect(own.currentBP).toBe(5000);
  });

  test(role + '時の巨人の鉄槌はダメージを受けた巨人の現在BPを倍にする', async () => {
    const { core, own, other, battle, endTurn } = setupIntercept(
      'PR-033',
      '1-0-007',
      '1-0-009',
      attacking
    );
    Effect.damage(new Stack({ type: '_messageReceived', source: other, core }), other, own, 1000);
    await battle();
    expect(own.currentBP).toBe(12000);
    await endTurn();
    expect(own.currentBP).toBe(7000);
  });

  test(
    role + '時のデッドヒートとサバイバルプログラムは現在BPが等しいときだけ相手に作用する',
    async () => {
      for (const id of ['PR-120', '1-3-067']) {
        const { core, owner, opponent, own, other, battle, endTurn } = setupIntercept(
          id,
          id === 'PR-120' ? '1-1-002' : '1-3-030',
          '1-0-009',
          attacking
        );
        await battle();
        expect(owner.trigger).toHaveLength(1);
        Effect.modifyBP(
          new Stack({ type: '_messageReceived', source: owner, core }),
          own,
          own,
          1000,
          { event: 'turnEnd', count: 1 }
        );
        await battle();
        expect(owner.trigger).toHaveLength(0);
        await endTurn();
        expect(other.bp).toBe(id === 'PR-120' ? 6000 : 1000);
        expect(opponent.life.current).toBe(id === 'PR-120' ? 7 : 8);
        expect(owner.life.current).toBe(8);
        expect(own.bp).toBe(5000);
      }
    }
  );

  test(role + '時の気ままな一人旅は味方1体の基本BPを上げる', async () => {
    const { own, battle, endTurn } = setupIntercept('2-0-363', '1-3-030', '1-0-009', attacking);
    await battle();
    await endTurn();
    expect(own.bp).toBe(10000);
  });

  test(role + '時の小さな木の実は相手のコスト4まで、上下どちらにもBPを合わせる', async () => {
    for (const id of ['1-0-007', '1-0-034', '1-2-010']) {
      const { own, other, owner, battle, endTurn } = setupIntercept(
        '1-4-056',
        '1-1-075',
        id,
        attacking
      );
      await battle();
      expect(owner.trigger).toHaveLength(id === '1-2-010' ? 1 : 0);
      expect(own.currentBP).toBe(id === '1-2-010' ? 4000 : other.currentBP);
      await endTurn();
      expect(own.currentBP).toBe(4000);
    }
  });
}

for (const bp of [7999, 8000, 8001]) {
  test('盛者必衰は相手の現在BP' + bp + 'を判定しターン中だけ下げる', async () => {
    const { core, owner, own, other, battle, endTurn } = setupIntercept(
      '1-4-129',
      '1-0-036',
      '1-0-009'
    );
    Effect.modifyBP(
      new Stack({ type: '_messageReceived', source: owner, core }),
      other,
      other,
      bp - other.bp,
      { event: 'turnEnd', count: 1 }
    );
    await battle();
    expect(other.currentBP).toBe(bp >= 8000 ? bp - 7000 : bp);
    expect(own.currentBP).toBe(6000);
    await endTurn();
    expect(other.currentBP).toBe(6000);
  });
}

test('戦闘していない巨人がいても巨人の鉄槌と気ままな一人旅は使えない', async () => {
  for (const id of ['PR-033', '2-0-363']) {
    const { owner, battle } = setupIntercept(id, '1-3-030', '1-0-009');
    owner.field.push(createUnit(owner, '1-0-007'));
    await battle();
    expect(owner.trigger).toHaveLength(1);
  }
});
