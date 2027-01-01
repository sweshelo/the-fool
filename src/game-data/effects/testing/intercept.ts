import { afterAll, beforeAll } from 'bun:test';
import type { Stack as GameStack } from '@/package/core/class/stack';

const { System, applyEffectsToCatalog } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept } = await import('@/package/core/class/card');

export function prepareInterceptTests() {
  const sleep = System.sleep;
  beforeAll(async () => {
    await applyEffectsToCatalog();
    System.sleep = async () => {};
  });
  afterAll(() => {
    System.sleep = sleep;
  });
}

export function setupIntercept(id: string, ownId: string, opponentId: string, attacking = true) {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  autoResponder.setHandler('intercept', (_, payload) => {
    const first = payload.choices?.items?.[0];
    return first ? [first.id] : [];
  });

  const turnPlayer = core.getTurnPlayer();
  const owner = attacking ? turnPlayer : turnPlayer.opponent;
  const opponent = owner.opponent;
  const own = createUnit(owner, ownId);
  const other = createUnit(opponent, opponentId);
  owner.field.push(own);
  opponent.field.push(other);
  const card = new Intercept(owner, id);
  owner.cp.current = card.catalog.cost;
  owner.trigger.push(card);

  const resolve = (
    type: GameStack['type'],
    source: GameStack['source'],
    target?: GameStack['target']
  ) => new Stack({ type, source, target, core }).resolve(core);
  const attacker = attacking ? own : other;
  const blocker = attacking ? other : own;
  const battle = () => resolve('battle', attacker, blocker);
  const block = () => resolve('block', attacker, blocker);
  const endTurn = () => resolve('turnEnd', turnPlayer);
  return {
    core,
    owner,
    opponent,
    card,
    own,
    other,
    resolve,
    battle,
    block,
    endTurn,
    autoResponder,
  };
}
