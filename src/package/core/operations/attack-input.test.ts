import { expect, test } from 'bun:test';
import { GameLogger } from '@/package/logging';
import { prepareInterceptTests } from '@/game-data/effects/testing/intercept';
const { createTestContext, createUnit } = await import('../testing');
const { Terminate } = await import('../class/terminate');
prepareInterceptTests();

function setup() {
  const { core, autoResponder } = createTestContext();
  const owner = core.getTurnPlayer();
  const opponent = owner.opponent;
  const attacker = createUnit(owner, '1-0-009');
  owner.field.push(attacker);
  const send = () =>
    core.handleMessage({
      action: { type: 'game', handler: 'core' },
      payload: { type: 'Attack', player: owner.id, target: attacker, remainingTime: 2000 },
    });
  const events: string[] = [];
  const broadcast = core.room.broadcastToAll;
  core.room.broadcastToAll = message => {
    if (message.payload.type === 'Operation') events.push(message.payload.action);
    broadcast(message);
  };
  core.room.visualEffect = body => {
    events.push(body.effect);
  };
  return { core, owner, opponent, attacker, autoResponder, send, events };
}

test('連打は宣言・ダメージ・凍結と解除が各1回で、行動権回復後の新規攻撃は通る', async () => {
  const { send, attacker, opponent, events } = setup();
  const before = opponent.life.current;
  await Promise.all([send(), send(), send()]);
  expect(events.filter(e => ['freeze', 'attack', 'launch', 'defrost'].includes(e))).toEqual([
    'freeze',
    'attack',
    'launch',
    'defrost',
  ]);
  expect(opponent.life.current).toBe(before - 1);
  attacker.active = true;
  await send();
  expect(opponent.life.current).toBe(before - 2);
});

test('ブロック待ちの再入力は保留せず、応答を処理する', async () => {
  const { opponent, autoResponder, send, events } = setup();
  const blocker = createUnit(opponent, '1-1-002');
  opponent.field.push(blocker);
  const before = opponent.life.current;
  let blocks = 0;
  autoResponder.setHandler('block', () => {
    blocks++;
    if (blocks === 1) void send();
    return [blocker.id];
  });
  await send();
  expect(blocks).toBe(1);
  expect(
    events.filter(e => ['freeze', 'attack', 'block', 'launch', 'defrost'].includes(e))
  ).toEqual(['freeze', 'attack', 'block', 'launch', 'defrost']);
  expect(opponent.life.current).toBe(before);
  expect(opponent.trash).toContain(blocker);
});

test('攻撃時の例外と攻撃不可で解除し別ルームも妨げない', async () => {
  const { owner, attacker, send, events } = setup();
  owner.field.pop();
  await expect(send()).rejects.toThrow('存在しないユニット');
  expect(events).toEqual(['freeze', 'defrost']);
  owner.field.push(attacker);
  attacker.active = false;
  await send();
  attacker.active = true;
  const another = setup();
  await Promise.all([send(), another.send()]);
  expect(events.filter(e => e === 'launch')).toHaveLength(1);
  expect(another.events).toContain('launch');
});

test('攻撃で決着した対戦は解凍しない', async () => {
  const { core, opponent, send, events } = setup();
  opponent.life.current = 1;
  core.room.logger = new GameLogger();
  await expect(send()).rejects.toBeInstanceOf(Terminate);
  expect(events).toContain('freeze');
  expect(events).not.toContain('defrost');
});
