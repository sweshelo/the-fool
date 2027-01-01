import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit } = await import('@/package/core/testing');
const { Intercept, Trigger } = await import('@/package/core/class/card');
prepareInterceptTests();

test('明鏡止水は自ターン終了時、豊穣の風車は自ターン開始時だけCPを増やす', async () => {
  const { owner, opponent, resolve, endTurn } = setupIntercept('1-1-040', '1-3-030', '1-0-009');
  owner.trigger.push(new Trigger(owner, '1-0-064'));
  await resolve('turnStart', opponent);
  await resolve('turnEnd', opponent);
  expect(owner.cp.current).toBe(0);
  await endTurn();
  expect(owner.cp.current).toBe(3);
  await resolve('turnStart', owner);
  expect(owner.cp.current).toBe(4);
});
test('移動要塞と最期の門は相手ターンのみ味方を強化、ライフ条件と期限も区別', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept(
    '1-0-068',
    '1-0-009',
    '1-0-009',
    false
  );
  owner.trigger.push(new Trigger(owner, '1-0-119'));
  owner.life.current = 4;
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(2);
  await resolve('turnStart', opponent);
  expect(own.currentBP).toBe(7000);
  expect(other.currentBP).toBe(6000);
  await resolve('turnEnd', opponent);
  expect(own.currentBP).toBe(6000);
  owner.life.current = 3;
  await resolve('turnStart', opponent);
  expect(own.currentBP).toBe(16000);
});
test('ハッピーキャットは相手のレベル2以上を、スケアクロウは両者を行動済にする', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-0-087', '1-1-075', '1-0-009');
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  const high = createUnit(opponent, '1-0-009');
  high.lv = 2;
  opponent.field.push(high);
  await resolve('turnStart', owner);
  expect(high.active).toBe(false);
  expect(other.active).toBe(true);
  expect(own.active).toBe(true);
  owner.trigger.push(new Intercept(owner, '1-1-066'));
  owner.cp.current = 4;
  await resolve('turnStart', owner);
  expect(own.active).toBe(false);
  expect(other.active).toBe(false);
});
test('金の卵と人類再生計画はライフ3以下で発動し、双方の場を空にする', async () => {
  const { core, owner, opponent, resolve } = setupIntercept('1-0-128', '1-0-009', '1-0-009');
  owner.life.current = 4;
  await resolve('turnStart', owner);
  expect(owner.cp.current).toBe(0);
  owner.life.current = 3;
  await resolve('turnStart', owner);
  expect(owner.cp.current).toBe(3);
  owner.cp.current = 5;
  owner.trigger.push(new Intercept(owner, '1-0-125'));
  await resolve('turnStart', owner);
  expect(core.players.every(player => player.field.length === 0)).toBe(true);
  expect(opponent.trash).toHaveLength(1);
});
test('ビンテージワインは味方の一時BP、ロック・フォールは双方の基本BPに作用', async () => {
  const { owner, own, other, resolve, endTurn } = setupIntercept('1-0-129', '1-0-009', '1-0-009');
  const ally = createUnit(owner, '1-3-030');
  owner.field.push(ally);
  await resolve('turnStart', owner);
  expect(own.currentBP).toBe(8000);
  expect(ally.currentBP).toBe(7000);
  owner.trigger.push(new Intercept(owner, '1-0-138'));
  owner.cp.current = 3;
  await resolve('turnStart', owner);
  expect(own.currentBP).toBe(5000);
  expect(other.bp).toBe(3000);
  await endTurn();
  expect(own.currentBP).toBe(3000);
});
for (const count of [1, 2, 3])
  test('光の再構築は味方' + count + '体から最大2体を回復', async () => {
    const { owner, opponent, own, resolve, endTurn } = setupIntercept(
      '1-0-133',
      '1-1-075',
      '1-0-009'
    );
    own.active = false;
    for (let i = 1; i < count; i++) {
      const unit = createUnit(owner);
      unit.active = false;
      owner.field.push(unit);
    }
    await resolve('turnEnd', opponent);
    expect(owner.trigger).toHaveLength(1);
    await endTurn();
    expect(owner.field.filter(unit => unit.active)).toHaveLength(Math.min(2, count));
  });
