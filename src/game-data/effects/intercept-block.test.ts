import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

for (const id of ['1-4-270', '1-3-254', '2-1-042', 'PR-144']) {
  test(id + ' は相手がブロックしても発動しない', async () => {
    const { owner, block } = setupIntercept(
      id,
      id === '1-4-270' ? '1-3-030' : '1-1-075',
      '1-0-009'
    );
    await block();
    expect(owner.trigger).toHaveLength(1);
  });
}

test('合気の神技はブロック側が低い場合だけ変更前の現在BPを交換し、ターン終了時に両方戻る', async () => {
  const { core, owner, own, other, block, endTurn } = setupIntercept(
    '1-4-270',
    '1-3-030',
    '1-0-009',
    false
  );
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.modifyBP(stack, other, other, 1500, { event: 'turnEnd', count: 1 });
  await block();
  expect([own.currentBP, other.currentBP]).toEqual([7500, 5000]);
  await endTurn();
  expect([own.currentBP, other.currentBP]).toEqual([5000, 6000]);
});

test('合気の神技は同値・優勢なら消費しない', async () => {
  for (const id of ['1-1-002', '1-1-075']) {
    const { owner, block } = setupIntercept('1-4-270', '1-3-030', id, false);
    await block();
    expect(owner.trigger).toHaveLength(1);
  }
});

test('封縛の御札はブロックした味方のみに適用し、呪縛は次ターンにも残る', async () => {
  const { owner, own, block, endTurn } = setupIntercept('PR-144', '1-1-075', '1-0-009', false);
  const second = createUnit(owner, '1-3-030');
  owner.field.push(second);
  await block();
  expect(own.currentBP).toBe(9000);
  expect(second.currentBP).toBe(5000);
  await endTurn();
  expect(own.currentBP).toBe(4000);
  expect(own.hasKeyword('呪縛')).toBe(true);
  expect(second.hasKeyword('呪縛')).toBe(false);
});

for (const count of [1, 2, 5]) {
  test(
    'ルクスアーマーとレンジャーズ・ストライクはブロック時の味方' + count + '体全員を強化',
    async () => {
      for (const id of ['1-3-254', '2-1-042']) {
        const { owner, other, block, endTurn } = setupIntercept(id, '1-1-075', '1-0-009', false);
        while (owner.field.length < count) owner.field.push(createUnit(owner, '1-1-075'));
        await block();
        const bonus = id === '1-3-254' ? 2000 : 1500 * count;
        for (const unit of owner.field) expect(unit.currentBP).toBe(4000 + bonus);
        expect(other.currentBP).toBe(6000);
        await endTurn();
        for (const unit of owner.field) expect(unit.currentBP).toBe(4000);
      }
    }
  );
}

for (const attacking of [true, false]) {
  const role = attacking ? '攻撃' : '防御';
  test(role + '時のトランスフォームは基本BPを上げて次の役割を制限する', async () => {
    const { own, battle, endTurn } = setupIntercept('2-1-052', '1-3-030', '1-0-009', attacking);
    await battle();
    await endTurn();
    expect(own.bp).toBe(8000);
    expect(own.hasKeyword('攻撃禁止')).toBe(!attacking);
    expect(own.hasKeyword('防御禁止')).toBe(attacking);
  });
  test(
    role + '時のレリックレイダーは戦闘相手にダメージを与え、相手がアタック中なら味方を強化',
    async () => {
      const { own, other, battle, endTurn } = setupIntercept(
        'SP-049',
        '1-1-002',
        '1-0-009',
        attacking
      );
      await battle();
      expect(other.currentBP).toBe(5000);
      expect(own.currentBP).toBe(attacking ? 5000 : 8000);
      await endTurn();
      expect(own.currentBP).toBe(5000);
    }
  );
}

test('魔炎の決意は自分の攻撃時に戦闘中の味方だけを種族を問わず強化する', async () => {
  const { owner, own, block, battle, endTurn } = setupIntercept('2-0-053', '1-1-002', '1-0-009');
  await block();
  expect(owner.trigger).toHaveLength(1);
  await battle();
  expect(own.currentBP).toBe(8000);
  await endTurn();
  expect(own.currentBP).toBe(5000);
});

test('魔炎の決意は悪魔のブロックで悪魔全体を強化し、それ以外の防御には使えない', async () => {
  for (const devil of [true, false]) {
    const { owner, own, block, battle } = setupIntercept(
      '2-0-053',
      devil ? '1-1-073' : '1-1-002',
      '1-0-009',
      false
    );
    const second = createUnit(owner, '1-1-073');
    const third = createUnit(owner, '1-3-030');
    owner.field.push(second, third);
    await block();
    expect(owner.trigger).toHaveLength(devil ? 0 : 1);
    await battle();
    expect(owner.trigger).toHaveLength(devil ? 0 : 1);
    expect(own.currentBP).toBe(own.bp + (devil ? 3000 : 0));
    expect(second.currentBP).toBe(devil ? 5000 : 2000);
    expect(third.currentBP).toBe(5000);
  }
});
