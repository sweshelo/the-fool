import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';
import type { Stack as GameStack } from '@/package/core/class/stack';

const { System, Effect, applyEffectsToCatalog, getCardEffect } =
  await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { default: catalog } = await import('@/game-data/catalog');
const sleep = System.sleep;

beforeAll(async () => {
  await applyEffectsToCatalog();
  System.sleep = async () => {};
});

afterAll(() => {
  System.sleep = sleep;
});

function setup() {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  const owner = core.getTurnPlayer();
  const opponent = owner.opponent;

  const resolve = (
    type: GameStack['type'],
    source: GameStack['source'],
    target?: GameStack['target']
  ) => new Stack({ type, source, target, core }).resolve(core);

  return { core, owner, opponent, autoResponder, resolve };
}

test('機械の全カタログIDが登録され、効果のあるカードにはハンドラがある', () => {
  const machines = [...catalog.values()].filter(card => card.species?.includes('機械'));
  expect(machines.length).toBeGreaterThan(0);
  for (const card of machines) {
    const effects = getCardEffect(card.id);
    expect(effects).toBeDefined();
    if (card.ability)
      expect(Object.values(effects ?? {}).some(handler => typeof handler === 'function')).toBe(
        true
      );
  }
});

for (const id of ['1-0-015', '1-0-022']) {
  test(`${id}のブロッカーはターン終了時までBP+2000`, async () => {
    const { owner, opponent, resolve } = setup();
    const blocker = createUnit(opponent, id);
    const attacker = createUnit(owner);
    opponent.field.push(blocker);
    owner.field.push(attacker);
    const base = blocker.bp;
    await resolve('block', attacker, blocker);
    expect(blocker.currentBP).toBe(base + 2000);
    await resolve('turnEnd', owner);
    expect(blocker.currentBP).toBe(base);
  });
}

test('ヤシオノトクリとキラーヴィーナスは行動済の相手のみを狙い、機械3体目でウェイトが発動する', async () => {
  const { core, owner, opponent, resolve } = setup();
  const active = createUnit(opponent, '1-0-009');
  const spent = createUnit(opponent, '1-0-009');
  spent.active = false;
  opponent.field.push(active, spent);
  const venus = createUnit(owner, '1-1-045');
  await core.drive(owner, venus);
  expect(active.active).toBe(true);
  await core.drive(owner, createUnit(owner, '1-0-018'));
  expect(spent.currentBP).toBe(2000);
  expect(active.currentBP).toBe(6000);
  await resolve('playerAttack', venus, opponent);
  expect(opponent.trash).toContain(spent);
  await core.drive(owner, createUnit(owner, '1-1-045'));
  expect(active.active).toBe(false);
});

test('ニードラーの基本BP加算とスピードシャークの機械限定の永続効果は別々に適用・解除される', async () => {
  const { core, owner, opponent } = setup();
  const crab = createUnit(owner, '1-0-009');
  const other = createUnit(owner);
  const enemy = createUnit(opponent, '1-0-009');
  owner.field.push(crab, other);
  opponent.field.push(enemy);
  const needle = createUnit(owner, '1-1-041');
  const shark = createUnit(owner, '1-1-049');
  await core.drive(owner, needle);
  await core.drive(owner, shark);
  expect(crab.bp).toBe(8000);
  expect(crab.currentBP).toBe(10000);
  expect(needle.currentBP).toBe(7000);
  expect(shark.currentBP).toBe(4000);
  expect(enemy.currentBP).toBe(6000);
  expect(other.currentBP).toBe(other.bp);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, enemy, shark);
  await stack.resolve(core);
  expect(crab.currentBP).toBe(8000);
  expect(needle.currentBP).toBe(5000);
});

test('イカロスはブロック時に行動権を消費し、オーバークロック時に基本BPを上げる', async () => {
  const { owner, opponent, resolve } = setup();
  const icarus = createUnit(opponent, '1-1-047');
  const attacker = createUnit(owner);
  opponent.field.push(icarus);
  owner.field.push(attacker);
  await resolve('block', attacker, icarus);
  expect(attacker.active).toBe(false);
  icarus.lv = 3;
  icarus.initBP();
  await resolve('overclock', opponent, icarus);
  expect(icarus.bp).toBe(11000);
});

test('フジツボ３姉弟の戦闘時BPは一時的で、ローグソルジャーは勝利時のみCP+2', async () => {
  const { owner, opponent, resolve } = setup();
  const soldier = createUnit(owner, '1-1-053');
  const siblings = createUnit(opponent, '1-3-112');
  owner.field.push(soldier);
  opponent.field.push(siblings);
  owner.cp.current = 0;
  await resolve('battle', soldier, siblings);
  expect([3000, 5000, 6000]).toContain(siblings.currentBP);
  expect(owner.cp.current).toBe(0);
  await resolve('win', siblings, soldier);
  expect(owner.cp.current).toBe(2);
  await resolve('turnEnd', owner);
  expect(siblings.currentBP).toBe(2000);
});

test('ドリルホエールは自分のターン終了時にだけ自壊する', async () => {
  const { owner, opponent, resolve } = setup();
  const whale = createUnit(owner, '1-2-031');
  owner.field.push(whale);
  await resolve('turnEnd', opponent);
  expect(owner.field).toContain(whale);
  await resolve('turnEnd', owner);
  expect(owner.trash).toContain(whale);
});

test('幽冥のイカロスは選んだ2枚を交換し、攻撃時にも相手の手札枚数を判定する', async () => {
  const { core, owner, opponent, autoResponder, resolve } = setup();
  const icarus = createUnit(owner, '1-3-217');
  const kept = createUnit(owner);
  const discarded = [createUnit(owner), createUnit(owner)];
  const drawn = [createUnit(owner), createUnit(owner)];
  owner.hand.push(kept, ...discarded);
  owner.deck.push(...drawn);
  opponent.hand.push(createUnit(opponent), createUnit(opponent));
  autoResponder.setHandler('card', () => discarded.map(card => card.id));
  await core.drive(owner, icarus);
  expect(owner.hand).toEqual([kept, ...drawn]);
  expect(owner.trash).toEqual(discarded);
  opponent.hand.push(createUnit(opponent));
  await resolve('attack', owner, icarus);
  expect(owner.hand).toHaveLength(3);
  opponent.hand.pop();
  await resolve('attack', owner, icarus);
  expect(owner.hand).toHaveLength(4);
  expect(discarded.filter(card => owner.hand.includes(card))).toHaveLength(1);
});

test('蛮勇のキャンサーの緑ドローは赤の対象がなくても発動し、両方ある場合は4000ダメージも与える', async () => {
  const { core, owner, opponent } = setup();
  owner.field.push(createUnit(owner, '1-1-053'), createUnit(owner, '1-0-009'));
  owner.deck.push(createUnit(owner), createUnit(owner));
  await core.drive(owner, createUnit(owner, '1-4-017'));
  expect(owner.hand).toHaveLength(1);
  const enemy = createUnit(opponent, '1-0-009');
  opponent.field.push(enemy);
  await core.drive(owner, createUnit(owner, '1-4-017'));
  expect(owner.hand).toHaveLength(2);
  expect(enemy.currentBP).toBe(2000);
});

test('フェザードールと阿修羅百式・戒は自ターンの奇数・偶数ラウンドで交互に発動する', async () => {
  const { core, owner, opponent, resolve } = setup();
  const feather = createUnit(owner, '1-4-102');
  const asura = createUnit(owner, '1-4-308');
  const enemy = createUnit(opponent, '1-2-031');
  owner.field.push(feather, asura);
  opponent.field.push(enemy);
  core.round = 1;
  await resolve('turnStart', opponent);
  expect(enemy.currentBP).toBe(10000);
  await resolve('turnStart', owner);
  expect(enemy.currentBP).toBe(4000);
  expect(enemy.active).toBe(true);
  core.round = 2;
  await resolve('turnStart', owner);
  expect(enemy.active).toBe(false);
  expect(feather.active).toBe(false);
  expect(asura.active).toBe(true);
  expect(enemy.currentBP).toBe(4000);
});

test('宇宙亡霊ジャ・アークは紫1・3・5で各効果が解禁され、紫を消費しない', async () => {
  const { core, owner, opponent, resolve } = setup();
  const arc = createUnit(owner, '2-0-130');
  await core.drive(owner, createUnit(owner, '2-0-130'));
  expect(owner.field[0]?.hasKeyword('行動制限')).toBe(true);
  owner.purple = 1;
  await core.drive(owner, arc);
  expect(arc.hasKeyword('行動制限')).toBe(false);
  const card = createUnit(opponent);
  opponent.trigger.push(card);
  owner.purple = 2;
  await resolve('attack', owner, arc);
  expect(arc.hasKeyword('貫通')).toBe(false);
  expect(opponent.trigger).toContain(card);
  owner.purple = 3;
  await resolve('attack', owner, arc);
  expect(arc.hasKeyword('貫通')).toBe(true);
  expect(opponent.trash).toContain(card);
  expect(owner.purple).toBe(3);
  owner.cp.current = 0;
  owner.deck.push(createUnit(owner));
  await resolve('playerAttack', arc, opponent);
  expect(owner.cp.current).toBe(0);
  owner.purple = 5;
  await resolve('playerAttack', arc, opponent);
  expect(owner.cp.current).toBe(1);
  expect(owner.hand).toHaveLength(1);
  expect(owner.purple).toBe(5);
  await resolve('turnEnd', owner);
  expect(arc.hasKeyword('貫通')).toBe(false);
});

test('ジャ・アークは相手のトリガーゾーンが空なら貫通だけを表示して付与する', async () => {
  const { owner, resolve } = setup();
  const arc = createUnit(owner, '2-0-130');
  owner.field.push(arc);
  owner.purple = 3;
  const show = spyOn(System, 'show');
  try {
    await resolve('attack', owner, arc);
    expect(show.mock.calls.map(call => call.slice(1))).toEqual([
      ['電撃奪取', 'ターン終了時まで【貫通】を得る'],
    ]);
    expect(arc.hasKeyword('貫通')).toBe(true);
  } finally {
    show.mockRestore();
  }
});

test('宇宙魍魎コ・モーノは他の味方の破壊で紫を得て、破壊時は紫2を使って捨札から特殊召喚する', async () => {
  const { core, owner, opponent } = setup();
  const sacrifice = createUnit(owner, '2-0-126');
  const unit = createUnit(owner, '2-0-217');
  owner.field.push(sacrifice);
  owner.purple = 0;
  await core.drive(owner, unit);
  expect(owner.trash).toContain(sacrifice);
  expect(owner.purple).toBe(2);
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.break(stack, createUnit(opponent), unit);
  await stack.resolve(core);
  expect(owner.field).toEqual([sacrifice]);
  expect(owner.trash).toEqual([unit]);
  expect(owner.purple).toBe(0);
});

test('コ・モーノは自身を破壊せず、捨札に対象がなければ紫を消費しない', async () => {
  const { core, owner } = setup();
  const unit = createUnit(owner, '2-0-217');
  owner.purple = 2;
  owner.trash.push(createUnit(owner, '1-0-009'), createUnit(owner, '2-0-130'));
  await core.drive(owner, unit);
  expect(owner.field).toContain(unit);
  expect(owner.purple).toBe(2);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, unit, unit);
  await stack.resolve(core);
  expect(owner.field).toHaveLength(0);
  expect(owner.purple).toBe(2);
});

test('凶賊のオークは同一対象にも5回加算し、現在BP10000を境に両キーワードが切り替わる', async () => {
  const { core, owner, opponent, resolve } = setup();
  const orc = createUnit(owner, '2-3-126');
  await core.drive(owner, orc);
  expect(orc.bp).toBe(16000);
  const enemy = createUnit(opponent);
  const damage = async (value: number) => {
    const stack = new Stack({ type: '_messageReceived', source: opponent, core });
    Effect.damage(stack, enemy, orc, value);
    await stack.resolve(core);
  };
  await damage(6000);
  expect(orc.hasKeyword('不屈')).toBe(true);
  expect(orc.hasKeyword('貫通')).toBe(true);
  await damage(1000);
  expect(orc.hasKeyword('不屈')).toBe(false);
  expect(orc.hasKeyword('貫通')).toBe(false);
  await resolve('turnEnd', owner);
  expect(orc.hasKeyword('不屈')).toBe(true);
  expect(orc.hasKeyword('貫通')).toBe(true);
});

test('暗黒機神ダークカイザーは即攻撃でき、追加ライフダメージは自分のライフ3以下で発生する', async () => {
  const { core, owner, opponent, resolve } = setup();
  const kaiser = createUnit(owner, 'PR-108');
  const enemy = createUnit(opponent, '1-0-009');
  opponent.field.push(enemy);
  await core.drive(owner, kaiser);
  expect(kaiser.hasKeyword('貫通')).toBe(true);
  expect(kaiser.hasKeyword('行動制限')).toBe(false);
  await resolve('attack', owner, kaiser);
  expect(enemy.currentBP).toBe(1000);
  const life = opponent.life.current;
  owner.life.current = 4;
  await resolve('playerAttack', kaiser, opponent);
  expect(opponent.life.current).toBe(life);
  owner.life.current = 3;
  await resolve('playerAttack', kaiser, opponent);
  expect(opponent.life.current).toBe(life - 1);
});

test('アルカイオスは神託がなくても相手の異なる2体に呪縛を与える', async () => {
  const { owner, opponent, resolve } = setup();
  const unit = createUnit(owner, '2-0-109');
  owner.field.push(unit);
  opponent.field.push(createUnit(opponent), createUnit(opponent), createUnit(opponent));
  await resolve('attack', owner, unit);
  expect(opponent.field.filter(enemy => enemy.hasKeyword('呪縛'))).toHaveLength(2);
});

test('ルクス・マキナは紫ゲージの消費には反応しない', async () => {
  const { core, owner, opponent } = setup();
  const unit = createUnit(owner, 'PR-170');
  const enemy = createUnit(opponent, '1-0-009');
  opponent.field.push(enemy);
  await core.drive(owner, unit);
  expect(enemy.currentBP).toBe(4000);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  await Effect.modifyPurple(stack, unit, owner, -1);
  await stack.resolve(core);
  expect(enemy.currentBP).toBe(4000);
});

test('フジツボの父の選告は相手が選び、機械は自分の手札に戻る', async () => {
  const { core, owner, opponent, autoResponder } = setup();
  const machine = createUnit(owner, '1-0-009');
  owner.trash.push(machine);
  autoResponder.setAutoSelectFirstOption();
  const prompt = spyOn(System, 'prompt');
  try {
    await core.drive(owner, createUnit(owner, '2-1-111'));
    expect(prompt.mock.calls[0]?.[1]).toBe(opponent.id);
    expect(owner.hand).toContain(machine);
  } finally {
    prompt.mockRestore();
  }
});

test('空戦型キャタピワラシの複製候補は味方の機械に限る', async () => {
  const { core, owner, opponent, autoResponder } = setup();
  const aircraft = createUnit(owner, '2-2-107');
  opponent.field.push(createUnit(opponent, '1-0-009'));
  let choices: string[] = [];
  autoResponder.setHandler('unit', (_, payload) => {
    choices = payload.choices?.items?.map(card => card.id) ?? [];
    return [aircraft.id];
  });
  await core.drive(owner, aircraft);
  expect(choices).toEqual([aircraft.id]);
  expect(owner.field.some(card => card.isCopy)).toBe(true);
});

test('ブラフマーは相手の場に破壊対象がなければ特殊召喚しない', async () => {
  const { owner, opponent, resolve } = setup();
  const brahma = createUnit(owner, '1-4-024');
  owner.field.push(brahma);
  const target = createUnit(opponent, '1-0-015');
  opponent.trash.push(target);
  const summon = spyOn(Effect, 'summon');
  try {
    await resolve('attack', owner, brahma);
    expect(summon).not.toHaveBeenCalled();
  } finally {
    summon.mockRestore();
  }
});

test('ブラフマーは特殊召喚前の相手ユニットから破壊対象を選ぶ', async () => {
  const { owner, opponent, resolve, autoResponder } = setup();
  const brahma = createUnit(owner, '1-4-024');
  owner.field.push(brahma);
  const target = createUnit(opponent, '1-0-015');
  opponent.field.push(target);
  const summoned = createUnit(opponent, '1-0-015');
  opponent.trash.push(summoned);
  let choices: string[] = [];
  autoResponder.setHandler('unit', (_, payload) => {
    choices = payload.choices?.items?.map(card => card.id) ?? [];
    return [target.id];
  });
  await resolve('attack', owner, brahma);
  expect(choices).toEqual([target.id]);
  expect(opponent.field).toContain(summoned);
  expect(opponent.trash).toContain(target);
});

test('タケミカヅチは相手ターン終了時に行動済の味方も対象にできる', async () => {
  const { owner, opponent, resolve } = setup();
  const ally = createUnit(opponent, '1-0-015');
  ally.active = false;
  opponent.field.push(createUnit(opponent, '1-3-110'), ally);
  await resolve('turnEnd', owner);
  expect(opponent.trash).toContain(ally);
});

test('グレイブガーディアンは相手ターン開始時に特殊召喚を開始してから効果を表示する', async () => {
  const { owner, opponent, resolve } = setup();
  const guardian = createUnit(opponent, '2-0-112');
  opponent.trash.push(guardian);
  const summon = spyOn(Effect, 'summon');
  const show = spyOn(System, 'show');
  try {
    await resolve('turnStart', owner);
    expect(summon.mock.invocationCallOrder[0]).toBeLessThan(show.mock.invocationCallOrder[0] ?? 0);
  } finally {
    summon.mockRestore();
    show.mockRestore();
  }
  expect(opponent.field).toContain(guardian);
  expect(opponent.trash).toHaveLength(0);
});

test('神槍戦騎オーディンは機械3枚を作成し、捨札3枚を消滅させる', async () => {
  const { owner, resolve } = setup();
  const odin = createUnit(owner, '2-3-015');
  owner.field.push(odin);
  owner.trash.push(createUnit(owner), createUnit(owner), createUnit(owner));
  await resolve('boot', owner, odin);
  expect(owner.delete).toHaveLength(3);
  expect(owner.trash).toHaveLength(0);
  expect(owner.hand).toHaveLength(3);
  expect(owner.hand.every(card => card.catalog.species?.includes('機械'))).toBe(true);
});
