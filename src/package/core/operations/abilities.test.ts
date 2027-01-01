import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';
import type { ServerWebSocket } from 'bun';
import type { Message } from '@/submodule/suit/types';

const { System, applyEffectsToCatalog } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('../testing');
const { Intercept } = await import('../class/card');
const { Delta } = await import('../class/delta');
const { Stack } = await import('../class/stack');
const { Room } = await import('../../server/room/room');
const { MessageHelper } = await import('../helpers/message');
const sleep = System.sleep;

beforeAll(async () => {
  await applyEffectsToCatalog();
  System.sleep = async () => {};
});
afterAll(() => {
  System.sleep = sleep;
});

test('相手ターンの召喚で意志の継承を使い、味方全員の沈黙だけを除去。相手のフェンリルが反応する', async () => {
  const { core, autoResponder } = createTestContext();
  const opponent = core.getTurnPlayer();
  const owner = opponent.opponent;
  const fenrir = createUnit(opponent, '2-2-120');
  const enemy = createUnit(opponent);
  enemy.delta.push(new Delta({ type: 'keyword', name: '沈黙' }));
  opponent.field.push(fenrir, enemy);
  const allies = [createUnit(owner), createUnit(owner)];
  for (const unit of allies) {
    unit.bp = 5000;
    unit.delta.push(
      new Delta({ type: 'keyword', name: '沈黙' }),
      new Delta({ type: 'keyword', name: '貫通' })
    );
    owner.field.push(unit);
  }
  const card = new Intercept(owner, '2-0-224');
  owner.trigger.push(card);
  owner.cp.current = 1;
  autoResponder.setHandler('intercept', (_, payload) =>
    payload.choices?.items?.map(item => item.id)
  );

  await core.drive(opponent, createUnit(opponent));

  expect(owner.trash).toContain(card);
  expect(owner.cp.current).toBe(0);
  expect(enemy.hasKeyword('沈黙')).toBe(true);
  for (const unit of allies) {
    expect(unit.hasKeyword('沈黙')).toBe(false);
    expect(unit.hasKeyword('貫通')).toBe(true);
    expect(unit.bp).toBe(4000);
  }
});

test('フェンリルは相手2体・自分0体で3CPになり、破壊耐性に関係なく相手の現在BPを得る', async () => {
  const { core, autoResponder } = createTestContext();
  const owner = core.getTurnPlayer();
  const fenrir = createUnit(owner, '2-2-120');
  owner.hand.push(fenrir);
  const target = createUnit(owner.opponent);
  target.delta.push(
    new Delta({ type: 'keyword', name: '破壊効果耐性' }),
    new Delta({ type: 'bp', diff: 1000 })
  );
  owner.opponent.field.push(target);
  const refresh = () => new Stack({ type: '_messageReceived', source: owner, core }).resolve(core);
  await refresh();
  expect(fenrir.currentCost).toBe(6);
  owner.opponent.field.push(createUnit(owner.opponent));
  await refresh();
  expect(fenrir.currentCost).toBe(3);
  owner.cp.current = 3;
  autoResponder.setAutoSelectFirst();
  await core.handleMessage({
    action: { type: 'game', handler: 'core' },
    payload: { type: 'UnitDrive', player: owner.id, target: fenrir },
  });
  expect(owner.cp.current).toBe(0);
  expect(owner.opponent.field).toContain(target);
  expect(fenrir.bp).toBe(2000 + target.currentBP);
});

test('起動可否は手番、CP、選択対象、沈黙、同一世代の履歴を検査し、実際の操作と一致する', async () => {
  const { core, autoResponder } = createTestContext();
  const owner = core.getTurnPlayer();
  const unit = createUnit(owner, '2-2-119');
  const target = createUnit(owner.opponent);
  const boot = () =>
    core.handleMessage({
      action: { type: 'game', handler: 'core' },
      payload: { type: 'Boot', player: owner.id, target: unit },
    });
  owner.field.push(unit);
  owner.cp.current = 1;
  expect(unit.canBoot).toBe(false);
  owner.opponent.field.push(target);
  owner.cp.current = 0;
  expect(unit.canBoot).toBe(false);
  owner.cp.current = 1;
  core.turn++;
  expect(unit.canBoot).toBe(false);
  core.turn--;
  unit.delta.push(new Delta({ type: 'keyword', name: '沈黙' }));
  const broadcast = spyOn(core.room, 'broadcastToAll');
  await boot();
  expect(broadcast).not.toHaveBeenCalled();
  expect(unit.isBooted).toBe(false);
  expect(unit.canBoot).toBe(false);
  unit.delta.pop();
  core.histories.push({ action: 'boot', card: unit, generation: unit.generation });
  expect(unit.canBoot).toBe(false);
  unit.generation++;
  unit.active = false;
  unit.delta.push(new Delta({ type: 'keyword', name: '行動制限' }));
  expect(unit.canBoot).toBe(true);
  autoResponder.setAutoSelectFirst();
  await boot();
  expect(target.hasKeyword('強制防御')).toBe(true);
  expect(owner.cp.current).toBe(0);
  owner.cp.current = 1;
  expect(unit.canBoot).toBe(false);
});

test('起動の合法手判定の結果は、所有者と相手の両方の Sync に載る', async () => {
  const room = new Room('sync');
  try {
    const { core, player1, player2 } = createTestContext();
    room.core = core;
    const owner = core.getTurnPlayer();
    const unit = createUnit(owner, '2-2-119');
    owner.field.push(unit);
    owner.opponent.field.push(createUnit(owner.opponent));
    owner.cp.current = 1;
    const sent = new Map<string, string>();
    for (const { id } of [player1, player2]) {
      const client = { send: (data: string) => sent.set(id, data) };
      // oxlint-disable-next-line typescript-eslint/no-unsafe-type-assertion -- 送信内容だけを確認するモック
      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
      room.clients.set(id, client as unknown as ServerWebSocket);
    }
    for (const [cp, canBoot] of [
      [1, true],
      [0, false],
    ] as const) {
      owner.cp.current = cp;
      sent.clear();
      room.sync();
      expect(sent.size).toBe(2);
      for (const data of sent.values()) {
        const field = JSON.parse(data).payload.body.players[owner.id].field;
        expect(field).toMatchObject([{ id: unit.id, canBoot }]);
      }
    }
  } finally {
    room.clients.clear();
    await room.dispose();
  }
});

test('再接続では未回答の対象選択を本人にだけ再送し、回答後は再送しない', async () => {
  const room = new Room('reconnect');
  try {
    const { player1, player2 } = createTestContext();
    const stack = new Stack({ type: 'drive', source: player1, core: room.core });
    const target = createUnit(player2);
    room.broadcastToAll(MessageHelper.freeze());
    const answer = System.prompt(stack, player1.id, {
      title: '破壊するユニットを選択',
      type: 'unit',
      items: [target],
    });
    const sent: Message[] = [];
    room.broadcastToPlayer = (_, message) => sent.push(message);
    room.resumeEffects(player2.id);
    expect(sent.map(m => m.payload.type)).toEqual(['Operation']);
    room.resumeEffects(player1.id);
    expect(sent[1]?.payload).toMatchObject({ type: 'Operation', action: 'freeze' });
    const prompt = sent[2]?.payload;
    if (prompt?.type !== 'Choices') throw new Error('対象選択が再送されていません');
    room.core.handleEffectResponse(prompt.promptId, [target.id]);
    expect(await answer).toEqual([target.id]);
    room.resumeEffects(player1.id);
    expect(sent.filter(m => m.payload.type === 'Choices')).toHaveLength(1);
  } finally {
    await room.dispose();
  }
});
