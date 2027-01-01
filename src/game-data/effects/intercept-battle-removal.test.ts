import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

for (const attacking of [true, false]) {
  const role = attacking ? '攻撃' : '防御';
  test(role + '時の神速の居合切りは緑の戦闘相手を破壊し、通常戦闘を行わない', async () => {
    const { core, own, owner, opponent, other, autoResponder } = setupIntercept(
      'PR-070',
      '1-3-030',
      '1-0-009',
      attacking
    );
    autoResponder.setAutoBlockFirst();
    await core.attack(attacking ? own : other);
    expect(opponent.trash).toEqual([other]);
    expect(owner.field).toEqual([own]);
    expect(own.currentBP).toBe(5000);
    expect(own.lv).toBe(1);
    expect([owner.life.current, opponent.life.current]).toEqual([8, 8]);
  });
  test(role + '時のクイックターンは戦闘中の味方だけを手札に戻す', async () => {
    const { own, other, owner, opponent, battle } = setupIntercept(
      '1-2-089',
      '1-0-036',
      '1-0-009',
      attacking
    );
    await battle();
    expect(owner.hand).toEqual([own]);
    expect(owner.field).toHaveLength(0);
    expect(opponent.field).toEqual([other]);
  });
  test(
    role + '時のスタン・ショックは戦闘相手の行動権を消費し、相手がブロック中なら呪縛も与える',
    async () => {
      const { own, other, battle } = setupIntercept('2-1-040', '1-1-075', '1-0-009', attacking);
      await battle();
      expect(other.active).toBe(false);
      expect(other.hasKeyword('呪縛')).toBe(attacking);
      expect(own.active).toBe(true);
    }
  );
  test(
    role + '時のレッドゾーンで両者が同時に倒れたら通常の戦闘とライフダメージは発生しない',
    async () => {
      const { core, owner, own, other, opponent, autoResponder } = setupIntercept(
        '2-2-136',
        '1-1-002',
        '1-3-030',
        attacking
      );
      autoResponder.setAutoBlockFirst();
      await core.attack(attacking ? own : other);
      expect(owner.trash.filter(card => card === own)).toHaveLength(1);
      expect(opponent.trash).toEqual([other]);
      expect([owner.life.current, opponent.life.current]).toEqual([8, 8]);
    }
  );
  test(
    role + '時の黒影王の巨手は戦闘ユニットも消滅でき、戦闘相手のBPだけを一時的に下げる',
    async () => {
      const { owner, own, other, battle, endTurn } = setupIntercept(
        '1-2-136',
        '1-3-030',
        '1-0-009',
        attacking
      );
      await battle();
      expect(owner.delete).toEqual([own]);
      expect(other.currentBP).toBe(2000);
      await endTurn();
      expect(other.currentBP).toBe(6000);
    }
  );
}

for (const lv of [1, 2, 3]) {
  test(
    'ダイヤモンドダストと阿鼻叫喚が戦闘相手のLv' + lv + 'に応じて沈黙・破壊を処理する',
    async () => {
      for (const id of ['2-1-047', '1-2-145']) {
        const { owner, other, opponent, battle } = setupIntercept(id, '1-0-036', '1-0-009');
        other.lv = lv;
        await battle();
        const diamond = id === '2-1-047';
        expect(owner.trigger).toHaveLength(!diamond && lv === 1 ? 1 : 0);
        expect(opponent.trash.includes(other)).toBe(lv >= (diamond ? 3 : 2));
        if (diamond && lv < 3) expect(other.hasKeyword('沈黙')).toBe(true);
      }
    }
  );
}

test('緑属性がほかにいても戦闘中の味方が赤なら神速の居合切りは使えない', async () => {
  const { owner, battle } = setupIntercept('PR-070', '1-1-002', '1-0-009');
  owner.field.push(createUnit(owner, '1-3-030'));
  await battle();
  expect(owner.trigger).toHaveLength(1);
});

test('黒影王の巨手は加護しかいない場合を見送り、ほかの味方がいればその味方を消滅させる', async () => {
  const { core, owner, own, other, battle } = setupIntercept('1-2-136', '1-3-030', '1-0-009');
  Effect.keyword(new Stack({ type: '_messageReceived', source: owner, core }), own, own, '加護');
  await battle();
  expect(owner.trigger).toHaveLength(1);
  const sacrifice = createUnit(owner, '1-1-002');
  owner.field.push(sacrifice);
  await battle();
  expect(owner.delete).toEqual([sacrifice]);
  expect(other.currentBP).toBe(2000);
});

test('ギルティブレイドは味方の登場で敵1体、攻撃側の戦闘で両軍1体ずつにダメージを与える', async () => {
  const drive = setupIntercept('2-0-140', '1-0-009', '1-0-009');
  await drive.resolve('drive', drive.opponent, drive.other);
  expect(drive.owner.trigger).toHaveLength(1);
  await drive.resolve('drive', drive.owner, drive.own);
  expect(drive.other.currentBP).toBe(4000);
  for (const attacking of [true, false]) {
    const { own, other, battle } = setupIntercept('2-0-140', '1-0-009', '1-0-009', attacking);
    await battle();
    expect([own.currentBP, other.currentBP]).toEqual(attacking ? [1000, 1000] : [6000, 6000]);
  }
});
