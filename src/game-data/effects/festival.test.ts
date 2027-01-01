import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';
import type { Player } from '@/package/core/class/Player';
import type { Stack as GameStack } from '@/package/core/class/stack';
const { System, Effect, EffectHelper, applyEffectsToCatalog, getCardEffect } =
  await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Evolve, Intercept, Trigger } = await import('@/package/core/class/card');
const { Joker } = await import('@/package/core/class/card/Joker');
const { default: catalog } = await import('@/game-data/catalog');
const { effectOwner } = await import('./engine/helper/random');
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
  autoResponder.setAutoSelectFirstOption();
  for (const type of ['card', 'intercept'])
    autoResponder.setHandler(type, (_, p) => p.choices?.items?.slice(0, 1).map(i => i.id));
  const owner = core.getTurnPlayer(),
    opponent = owner.opponent;
  const stack = new Stack({ type: '_messageReceived', core, source: owner });
  const resolve = (
    type: GameStack['type'],
    source: GameStack['source'],
    target?: GameStack['target']
  ) => new Stack({ type, source, target, core }).resolve(core);
  return { core, owner, opponent, stack, resolve, autoResponder };
}

test('極夜祭60枚と節制3種は本文・効果・画像を持つ', () => {
  const ids = [
    ...Array.from({ length: 60 }, (_, i) => 'AI-' + String(i + 1).padStart(3, '0')),
    'リトル・ミクスチャー',
    'ツイン・ゴブレット',
    'イーブン・スケール',
  ];
  for (const id of ids) {
    const card = catalog.get(id);
    expect(card?.img).toStartWith('/image/festival/');
    expect(card?.ability).not.toContain('##');
    expect(Object.keys(getCardEffect(id) ?? {}).length, id).toBeGreaterThan(0);
  }
});

test('玉込めは捨札と作成を改行して表示し、捨てる手札を選ぶ', async () => {
  const { owner, resolve } = setup();
  const unit = createUnit(owner, 'AI-004');
  const card = createUnit(owner, 'AI-003');
  owner.field.push(unit);
  owner.hand.push(card);
  const show = spyOn(System, 'show');
  const prompt = spyOn(System, 'prompt');
  try {
    await resolve('boot', owner, unit);
    expect(show.mock.calls.map(([, title, message]) => [title, message])).toEqual([
      ['起動・玉込め', '手札を1枚捨てる\n[火薬玉のポン太]をトリガーゾーンに作成'],
    ]);
    expect(prompt.mock.calls[0]?.[2].title).toBe('捨てるカードを選んでください。');
    expect(owner.trash).toContain(card);
    expect(owner.trigger.map(item => item.catalogId)).toEqual(['AI-001']);
  } finally {
    prompt.mockRestore();
    show.mockRestore();
  }
});

const furnaceCases = [
  { id: 'AI-002', make: (owner: Player) => createUnit(owner, 'AI-002'), damage: [0, 0, 8000] },
  { id: 'AI-017', make: (owner: Player) => new Evolve(owner, 'AI-017'), damage: [0, 0, 8000] },
  {
    id: 'AI-052',
    make: (owner: Player) => new Trigger(owner, 'AI-052'),
    damage: [4000, 4000, 4000],
  },
  {
    id: 'AI-008',
    make: (owner: Player) => new Intercept(owner, 'AI-008'),
    damage: [0, 5000, 5000],
  },
];
for (const { id, make, damage } of furnaceCases) {
  test(`星を鋳る炉で${id}を破壊すると種別に応じたダメージを与える`, async () => {
    const { core, owner, opponent } = setup();
    const card = make(owner);
    owner.trigger.push(card);
    const enemies = Array.from({ length: 3 }, () => createUnit(opponent, 'AI-034'));
    for (const enemy of enemies) enemy.bp = 10000;
    opponent.field.push(...enemies);
    await core.drive(owner, createUnit(owner, 'AI-007'));
    expect(owner.trash).toContain(card);
    expect(enemies.map(unit => unit.damageTaken).sort((a, b) => a - b)).toEqual(damage);
  });
}

for (const [id, message] of Object.entries({
  'AI-021': '4000ダメージ\nトリガーゾーンのカードを1枚破壊',
  'AI-034': '4000ダメージ\nトリガーゾーンのカードを1枚破壊',
})) {
  test(`飛び火注意報は${id}のBPにかかわらず伏せを破壊する`, async () => {
    const { core, owner, opponent } = setup();
    owner.cp.current = 3;
    owner.field.push(createUnit(owner, 'AI-003'));
    owner.trigger.push(new Intercept(owner, 'AI-009'));
    opponent.trigger.push(new Trigger(opponent, 'AI-052'));
    const target = createUnit(opponent, id);
    const show = spyOn(System, 'show');
    try {
      await core.drive(opponent, target);
      expect(
        show.mock.calls.filter(([, title]) => title === '飛び火注意報').map(([, , text]) => text)
      ).toEqual([message]);
      expect(opponent.field).toContain(target);
      expect(target.currentBP).toBe(id === 'AI-021' ? 4000 : 3000);
      expect(opponent.trigger).toHaveLength(0);
    } finally {
      show.mockRestore();
    }
  });
}

test('氷結で効果ダメージだけを消去し、解除すると期限内のBP補正が復帰する', async () => {
  const { owner, stack, resolve } = setup();
  const unit = createUnit(owner, 'AI-034');
  owner.field.push(unit);
  Effect.modifyBP(stack, unit, unit, 3000, { event: 'turnEnd', count: 1 });
  Effect.damage(stack, unit, unit, 2000);
  Effect.damage(stack, unit, unit, 1000, 'battle');
  Effect.keyword(stack, unit, unit, '呪傷');
  Effect.keyword(stack, unit, unit, '氷結');
  expect(unit.currentBP).toBe(6000);
  Effect.damage(stack, unit, unit, 9000);
  Effect.modifyBP(stack, unit, unit, -2000, { event: 'turnEnd', count: 1 });
  Effect.modifyBP(stack, unit, unit, 1000, { isBaseBP: true });
  expect(unit.currentBP).toBe(7000);
  Effect.removeKeyword(stack, unit, '氷結');
  expect(unit.currentBP).toBe(10000);
  await resolve('turnEnd', owner);
  expect(unit.damageTaken).toBe(1000);
  Effect.clock(stack, unit, unit, 1);
  expect(unit.damageTaken).toBe(0);
  expect(unit.hasKeyword('呪傷')).toBeTrue();
  Effect.damage(stack, unit, unit, 1000);
  Effect.removeKeyword(stack, unit, '呪傷');
  expect(unit.damageTaken).toBe(1000);
  await resolve('turnEnd', owner);
  expect(unit.damageTaken).toBe(0);
});

test('スカディの全体氷結は後続にも作用し、沈黙で常在BPが復帰する', async () => {
  const { owner, opponent, core, stack, resolve } = setup();
  const queen = createUnit(owner, 'AI-027'),
    drum = createUnit(opponent, 'AI-033'),
    small = createUnit(opponent, 'AI-012');
  opponent.field.push(drum);
  await core.drive(owner, queen);
  await core.drive(opponent, small);
  expect(small.currentBP).toBe(small.bp);
  await resolve('turnEnd', owner);
  expect(queen.bp).toBe(2000);
  Effect.keyword(stack, queen, queen, '沈黙');
  expect(small.hasKeyword('氷結')).toBeFalse();
  expect(small.currentBP).toBe(small.bp + 2000);
});

test('隠密は敵の抽選で不足分だけ選び、自分の抽選は制限しない', () => {
  const { owner, opponent, stack } = setup();
  const ordinary = createUnit(opponent),
    a = createUnit(opponent),
    b = createUnit(opponent);
  opponent.field.push(ordinary, a, b);
  for (const unit of [a, b]) Effect.keyword(stack, unit, unit, '隠密');
  const draw = () => EffectHelper.random(opponent.field, 2);
  expect(effectOwner.run(owner, draw)[0]).toBe(ordinary);
  expect(effectOwner.run(owner, () => EffectHelper.random([a, b], 3))).toHaveLength(2);
  expect(effectOwner.run(opponent, () => EffectHelper.random([a]))).toEqual([a]);
});

test('伏せ札のポン太を複数破壊した場合も各自が発動し、隠密を避ける', async () => {
  const { owner, opponent, stack, core } = setup();
  const hidden = createUnit(opponent, 'AI-012'),
    normal = createUnit(opponent, 'AI-034');
  await core.drive(opponent, hidden);
  opponent.field.push(normal);
  owner.trigger.push(createUnit(owner, 'AI-001'), createUnit(owner, 'AI-001'));
  for (const card of owner.trigger) Effect.break(stack, createUnit(owner), card);
  await stack.resolve(core);
  expect(normal.currentBP).toBe(1000);
  expect(hidden.damageTaken).toBe(0);
});

test('たき火番は常在の氷結を残し、通常の氷結を解除する', async () => {
  const { owner, opponent, core, resolve } = setup();
  const swan = createUnit(opponent, 'AI-021'),
    red = createUnit(owner, 'AI-003');
  await core.drive(opponent, swan);
  owner.field.push(red);
  owner.trigger.push(new Intercept(owner, 'AI-008'));
  await resolve('battle', red, swan);
  expect(swan.hasKeyword('氷結')).toBeFalse();
  expect(red.currentBP).toBe(red.bp + 2000);
  await core.drive(opponent, createUnit(opponent, 'AI-027'));
  owner.trigger.push(new Intercept(owner, 'AI-008'));
  await resolve('battle', red, swan);
  expect(swan.hasKeyword('氷結')).toBeTrue();
  expect(red.currentBP).toBe(red.bp);
});

test('カーミラはBP低下を含めず、残存ダメージ分だけ追撃する', async () => {
  const { owner, opponent, stack, resolve } = setup();
  const unit = createUnit(opponent, 'AI-034');
  opponent.field.push(unit);
  owner.field.push(createUnit(owner, 'AI-047'));
  owner.purple = 2;
  Effect.damage(stack, unit, unit, 1500);
  Effect.modifyBP(stack, unit, unit, -1000, { event: 'turnEnd', count: 1 });
  Effect.keyword(stack, unit, unit, '呪傷');
  await resolve('turnEnd', owner);
  expect(unit.damageTaken).toBe(3000);
  expect(owner.purple).toBe(2);
});

test('リトル・ミクスチャーは伏せ札を破壊せずトリガーと交換する', async () => {
  const { owner, resolve } = setup();
  const card = createUnit(owner, 'AI-001'),
    trigger = new Trigger(owner, 'AI-052');
  owner.trigger.push(card);
  owner.deck.push(trigger);
  await resolve('joker', owner, new Joker(owner, 'リトル・ミクスチャー'));
  expect(owner.trigger).toEqual([trigger]);
  expect(owner.hand).toEqual([card]);
});

for (const count of [0, 1, 3]) {
  test(`クロッカの選略②は行動済の味方${count}体から最大2体を回復し、人数を尋ねない`, async () => {
    const { core, owner, opponent, autoResponder } = setup();
    const enemy = createUnit(opponent);
    enemy.active = false;
    opponent.field.push(enemy);
    const allies = Array.from({ length: count }, () => createUnit(owner));
    for (const ally of allies) ally.active = false;
    owner.field.push(...allies);
    let options = 0;
    autoResponder.setHandler('option', () => {
      options++;
      return ['2'];
    });
    await core.drive(owner, createUnit(owner, 'AI-016'));
    expect(options).toBe(1);
    expect(enemy.active).toBeTrue();
    expect(allies.filter(unit => unit.active)).toHaveLength(Math.min(count, 2));
  });
}

test('門限は日の出までは行動済3体のうち加護のない1体だけを戻す', async () => {
  const { owner, opponent, stack, resolve } = setup();
  owner.cp.current = 1;
  owner.field.push(createUnit(owner, 'AI-016'));
  owner.trigger.push(new Intercept(owner, 'AI-020'));
  const target = createUnit(opponent);
  const protectedUnits = [createUnit(opponent), createUnit(opponent)];
  opponent.field.push(target, ...protectedUnits);
  for (const unit of opponent.field) unit.active = false;
  for (const unit of protectedUnits) Effect.keyword(stack, unit, unit, '加護');
  await resolve('turnEnd', opponent);
  expect(opponent.hand).toContain(target);
  expect(opponent.field).toEqual(protectedUnits);
});

for (const { copies, space, expected } of [
  { copies: 1, space: 2, expected: 1 },
  { copies: 2, space: 2, expected: 2 },
  { copies: 2, space: 1, expected: 1 },
  { copies: 2, space: 0, expected: 0 },
]) {
  test(`舞台袖の花束は同名${copies}枚・空き${space}枚で枚数を尋ねず${expected}枚回収する`, async () => {
    const { core, owner, resolve, autoResponder } = setup();
    const unit = createUnit(owner, 'AI-021');
    unit.lv = 3;
    owner.field.push(unit);
    owner.trigger.push(new Trigger(owner, 'AI-053'));
    owner.trash.push(
      createUnit(owner),
      ...Array.from({ length: copies }, () => createUnit(owner, unit.catalogId))
    );
    owner.hand.push(
      ...Array.from({ length: core.room.rule.player.max.hand - space }, () => createUnit(owner))
    );
    let options = 0;
    autoResponder.setHandler('option', () => {
      options++;
      return ['one'];
    });
    await resolve('overclock', unit, unit);
    expect(owner.trigger).toHaveLength(0);
    expect(options).toBe(0);
    expect(owner.hand.filter(card => card.catalogId === unit.catalogId)).toHaveLength(expected);
    expect(owner.trash.filter(card => card.catalogId === unit.catalogId)).toHaveLength(
      copies - expected
    );
  });
}

test('屋台の大当たりはデッキが2枚なら発動せず、3枚なら発動する', async () => {
  const { owner, opponent, resolve } = setup();
  const attacker = createUnit(owner, 'AI-021');
  const trigger = new Trigger(owner, 'AI-054');
  owner.field.push(attacker);
  owner.trigger.push(trigger);
  owner.deck.push(createUnit(owner), createUnit(owner));

  await resolve('playerAttack', attacker, opponent);
  expect(owner.trigger).toContain(trigger);
  expect(owner.deck).toHaveLength(2);
  expect(owner.hand).toHaveLength(0);

  owner.deck.push(createUnit(owner));
  await resolve('playerAttack', attacker, opponent);
  expect(owner.trash).toContain(trigger);
  expect(owner.deck).toHaveLength(2);
  expect(owner.hand).toHaveLength(1);
});

test('閉幕後の拍手はコストが2種類だけでも各1枚を手札に加える', async () => {
  const { owner, opponent, resolve } = setup();
  owner.trigger.push(new Trigger(owner, 'AI-055'));
  opponent.field.push(...Array.from({ length: 3 }, () => createUnit(opponent)));
  owner.deck.push(
    createUnit(owner, 'AI-021'),
    createUnit(owner, 'AI-021'),
    createUnit(owner, 'AI-034')
  );
  await resolve('turnEnd', opponent);
  expect(owner.hand.map(card => card.catalogId).sort()).toEqual(['AI-021', 'AI-034']);
});

test('イーブン・スケールは空の場からでも加護を選ばない', async () => {
  const { owner, opponent, stack, resolve } = setup();
  const protectedUnit = createUnit(opponent);
  opponent.field.push(protectedUnit, createUnit(opponent), createUnit(opponent));
  Effect.keyword(stack, protectedUnit, protectedUnit, '加護');
  await resolve('joker', owner, new Joker(owner, 'イーブン・スケール'));
  expect(opponent.field).toEqual([protectedUnit]);
});

test('グリフで味方を戻す時、迷子のお知らせは手札4枚なら1枚引く', async () => {
  const { core, owner, opponent } = setup();
  const ally = createUnit(owner, 'AI-034'),
    enemy = createUnit(opponent);
  ally.active = false;
  enemy.active = false;
  owner.field.push(ally);
  opponent.field.push(enemy);
  owner.hand.push(...Array.from({ length: 4 }, () => createUnit(owner)));
  owner.deck.push(createUnit(owner), createUnit(owner));
  owner.trigger.push(new Intercept(owner, 'AI-057'));
  await core.drive(owner, createUnit(owner, 'AI-015'));
  expect(owner.hand).toContain(ally);
  expect(ally.currentCost).toBe(3);
  expect(owner.hand).toHaveLength(6);
  expect(opponent.delete).toContain(enemy);
});

test('東の空へは手札戻しと消滅を同じタイトルで一度だけ表示する', async () => {
  const { core, owner, opponent } = setup();
  const ally = createUnit(owner);
  const enemy = createUnit(opponent);
  ally.active = false;
  enemy.active = false;
  owner.field.push(ally);
  opponent.field.push(enemy);
  const show = spyOn(System, 'show');
  try {
    await core.drive(owner, createUnit(owner, 'AI-015'));
    expect(show.mock.calls.map(([, title, message]) => [title, message])).toEqual([
      [
        '無我の境地＆東の空へ',
        '対戦相手の効果によって行動権を消費しない\n味方を手札に戻す\n敵ユニットを消滅',
      ],
    ]);
  } finally {
    show.mockRestore();
  }
});

test('手札上限による捨札送りではグリフも迷子のお知らせも後続効果を使えない', async () => {
  const { core, owner, opponent } = setup();
  const ally = createUnit(owner, 'AI-034'),
    enemy = createUnit(opponent);
  ally.active = false;
  enemy.active = false;
  owner.field.push(ally);
  opponent.field.push(enemy);
  owner.hand.push(
    ...Array.from({ length: core.room.rule.player.max.hand }, () => createUnit(owner))
  );
  owner.trigger.push(new Intercept(owner, 'AI-057'));
  await core.drive(owner, createUnit(owner, 'AI-015'));
  expect(owner.trash).toContain(ally);
  expect(owner.trigger).toHaveLength(1);
  expect(opponent.field).toContain(enemy);
});

test('通常付与のキーワードは沈黙によるフィールド効果解除を経ても残る', async () => {
  const { core, owner, stack } = setup();
  const unit = createUnit(owner, '1-2-056');
  await core.drive(owner, unit);
  Effect.keyword(stack, unit, unit, '沈黙');
  Effect.removeKeyword(stack, unit, '沈黙');
  expect(unit.hasKeyword('呪縛')).toBeTrue();
  expect(unit.hasKeyword('固着')).toBeTrue();
});

for (const immune of [false, true]) {
  test('ツイン・ゴブレットは行動権消費成功時だけ味方を回復 ' + immune, async () => {
    const { owner, opponent, resolve, stack } = setup();
    const ally = createUnit(owner, 'AI-034'),
      enemy = createUnit(opponent, 'AI-034');
    owner.field.push(ally);
    opponent.field.push(enemy);
    Effect.activate(stack, ally, ally, false);
    if (immune) Effect.keyword(stack, enemy, enemy, '無我の境地');
    await resolve('joker', owner, new Joker(owner, 'ツイン・ゴブレット'));
    expect(enemy.active).toBe(immune);
    expect(ally.active).toBe(!immune);
    expect(ally.lv).toBe(1);
  });
}
for (const n of [1, 2, 3])
  test('一夜の大舞台は味方1〜2体で1体だけ強化 ' + n, async () => {
    const { owner, resolve } = setup();
    owner.field.push(...Array.from({ length: n }, () => createUnit(owner, 'AI-034')));
    owner.trigger.push(new Intercept(owner, 'AI-059'));
    await resolve('turnStart', owner);
    expect(owner.field.filter(u => u.hasKeyword('貫通')).length).toBe(n === 3 ? 0 : 1);
  });
for (const n of [0, 1, 2])
  test('おひとり様は手札を残して2枚補充 ' + n, async () => {
    const { owner, resolve } = setup();
    const hand = Array.from({ length: n }, () => createUnit(owner));
    owner.hand.push(...hand);
    owner.deck.push(...Array.from({ length: 6 }, () => createUnit(owner)));
    owner.trigger.push(new Trigger(owner, 'AI-052'));
    await resolve('turnEnd', owner);
    expect(owner.hand.length).toBe(n === 2 ? 2 : n + 2);
    for (const card of hand) expect(owner.hand).toContain(card);
  });
test('舞台袖の花束は場を離れた個体を同名で代用しない', async () => {
  const { owner, resolve } = setup();
  const target = createUnit(owner, 'AI-021');
  target.lv = 3;
  owner.field.push(createUnit(owner, 'AI-021'));
  owner.trash.push(createUnit(owner, 'AI-021'));
  owner.trigger.push(new Trigger(owner, 'AI-053'));
  await resolve('overclock', target, target);
  expect(owner.trigger.length).toBe(1);
});

test('ヒョイがゲージ1から登場し、自身に氷結を付与すると両替商が1枚引いて沈黙する', async () => {
  const { core, owner, resolve } = setup();
  const unit = createUnit(owner, 'AI-042'),
    merchant = createUnit(owner, 'AI-045');
  owner.purple = 1;
  await core.drive(owner, unit);
  expect(unit.canBoot).toBeTrue();
  owner.field.push(merchant);
  owner.deck.push(createUnit(owner), createUnit(owner));
  await resolve('boot', owner, unit);
  expect(unit.hasKeyword('氷結')).toBeTrue();
  expect(owner.purple).toBe(0);
  expect(owner.hand).toHaveLength(1);
  expect(merchant.hasKeyword('沈黙')).toBeTrue();
});

test('ケイローンは味方の勝利で神託を消費し、行動権とターン限定の貫通を与える', async () => {
  const { owner, opponent, core, resolve } = setup();
  const master = createUnit(owner, 'AI-037'),
    ally = createUnit(owner, 'AI-031');
  owner.deck.push(ally);
  await core.drive(owner, master);
  expect(ally.bp).toBe(3000);
  expect(ally.hasKeyword('行動制限')).toBeFalse();
  ally.active = false;
  await resolve('win', createUnit(opponent), ally);
  expect(ally.active).toBeTrue();
  expect(ally.hasKeyword('貫通')).toBeTrue();
  expect(master.hasKeyword('神託')).toBeFalse();
  await resolve('turnEnd', owner);
  expect(ally.hasKeyword('貫通')).toBeFalse();
});

for (const { held, drawn } of [
  { held: 5, drawn: 1 },
  { held: 6, drawn: 0 },
]) {
  test(`迷子のお知らせは戻る前の手札が${held}枚なら${drawn}枚引く`, async () => {
    const { owner, opponent, core, stack } = setup();
    const unit = createUnit(owner, 'AI-034');
    owner.field.push(unit);
    owner.hand.push(...Array.from({ length: held }, () => createUnit(owner)));
    owner.deck.push(createUnit(owner), createUnit(owner));
    owner.trigger.push(new Intercept(owner, 'AI-057'));
    Effect.bounce(stack, createUnit(opponent), unit);
    await stack.resolve(core);
    expect(owner.hand).toContain(unit);
    expect(unit.currentCost).toBe(2);
    expect(owner.hand).toHaveLength(held + drawn + 1);
    expect(owner.deck).toHaveLength(2 - drawn);
  });
}

test('舞台袖の花束はコスト1のOCでは発動しない', async () => {
  const { owner, resolve } = setup();
  const unit = createUnit(owner, 'SP-053');
  unit.lv = 3;
  owner.field.push(unit);
  owner.trash.push(createUnit(owner, unit.catalogId));
  owner.trigger.push(new Trigger(owner, 'AI-053'));
  await resolve('overclock', unit, unit);
  expect(owner.trigger).toHaveLength(1);
  expect(owner.hand).toHaveLength(0);
});

test('スカディは双方のターン終了時に基本BPが減りLv1なら2回で退場する', async () => {
  const { core, owner, opponent, resolve } = setup();
  const queen = createUnit(owner, 'AI-027');
  expect(queen.catalog.bp).toEqual([4000, 5000, 6000]);
  await core.drive(owner, queen);
  await resolve('turnEnd', owner);
  expect(queen.bp).toBe(2000);
  await resolve('turnEnd', opponent);
  expect(owner.trash).toContain(queen);
});

test('ヴァルカンは双方のターン終了時に氷結した敵だけを1体ずつ破壊する', async () => {
  const { core, owner, opponent, stack, resolve } = setup();
  const vulcan = createUnit(owner, 'AI-007');
  const normal = createUnit(opponent);
  opponent.field.push(normal);
  await core.drive(opponent, createUnit(opponent, 'AI-021'));
  await core.drive(opponent, createUnit(opponent, 'AI-021'));
  await core.drive(owner, vulcan);
  Effect.keyword(stack, vulcan, vulcan, '氷結');
  expect(opponent.field).toHaveLength(3);
  await resolve('turnEnd', owner);
  expect(opponent.field).toHaveLength(2);
  await resolve('turnEnd', opponent);
  expect(opponent.field).toEqual([normal]);
  expect(owner.field).toContain(vulcan);
});

test('オットーはLv3の千の顔で特殊召喚してからLv1に戻る', async () => {
  const { owner, resolve } = setup();
  const otto = createUnit(owner, 'AI-026');
  const unit = createUnit(owner, 'AI-025');
  otto.lv = 2;
  owner.field.push(otto);
  owner.hand.push(unit);
  await resolve('boot', owner, otto);
  expect(owner.field).toContain(unit);
  expect(otto.lv).toBe(1);
});

for (const space of [1, 2]) {
  test(`リトル・ミクスチャーは戻した後の空き${space}枠にだけセットする`, async () => {
    const { owner, core, resolve } = setup();
    const max = core.room.rule.player.max.trigger;
    owner.trigger.push(...Array.from({ length: max - space + 1 }, () => createUnit(owner)));
    owner.deck.push(
      new Trigger(owner, 'AI-052'),
      new Trigger(owner, 'AI-053'),
      new Trigger(owner, 'AI-054')
    );
    await resolve('joker', owner, new Joker(owner, 'リトル・ミクスチャー'));
    expect(owner.trigger).toHaveLength(max);
    expect(owner.deck).toHaveLength(3 - space);
    expect(owner.hand).toHaveLength(1);
  });
}

test('ダルマンがOCで戻った後に花束は発動しない', async () => {
  const { owner, resolve } = setup();
  const unit = createUnit(owner, '2-0-008');
  unit.lv = 3;
  owner.field.push(unit);
  owner.trash.push(createUnit(owner, '2-0-008'), createUnit(owner, '2-0-008'));
  owner.trigger.push(new Trigger(owner, 'AI-053'));
  await resolve('overclock', unit, unit);
  expect(owner.hand.map(c => c.catalogId)).toEqual(['2-0-008']);
  expect(owner.trigger.length).toBe(1);
});
test('ターン開始時に復帰したレイシーに大舞台を使える', async () => {
  const { owner, resolve } = setup();
  const unit = createUnit(owner, 'PR-201');
  owner.trash.push(unit);
  owner.trigger.push(new Intercept(owner, 'AI-059'));
  await resolve('turnStart', owner);
  expect(owner.field.map(c => c.catalogId)).toEqual(['PR-201']);
  expect(unit.hasKeyword('貫通')).toBeTrue();
  expect(unit.hasKeyword('行動制限')).toBeFalse();
});

for (const count of [1, 2, 3, 4, 5])
  test('バロックは加護を含む敵全体の基本BPを1種類につき1500下げる ' + count, async () => {
    const { core, owner, opponent, stack } = setup();
    const protectedEnemy = createUnit(opponent, 'AI-036');
    protectedEnemy.lv = 3;
    protectedEnemy.initBP();
    const other = createUnit(opponent, 'AI-036');
    const enemies = [protectedEnemy, other];
    opponent.field.push(...enemies);
    Effect.keyword(stack, protectedEnemy, protectedEnemy, '加護');
    for (const id of ['AI-001', 'AI-002', 'AI-003', 'AI-005'].slice(0, count - 1))
      owner.field.push(createUnit(owner, id));
    const unit = createUnit(owner, 'AI-036');
    await core.drive(owner, unit);
    expect(protectedEnemy.bp).toBe(9000 - count * 1500);
    if (count === 5) expect(opponent.field.includes(other)).toBeFalse();
    else expect(other.bp).toBe(7000 - count * 1500);
    expect(unit.hasKeyword('不屈')).toBeTrue();
  });

test('年輪はフィンカで3CPにしたバロックを5CPとして計算する', async () => {
  const { core, owner, opponent, resolve } = setup();
  const unit = createUnit(owner, 'AI-035'),
    barock = createUnit(owner, 'AI-036'),
    enemy = createUnit(opponent, 'AI-036');
  enemy.lv = 3;
  enemy.initBP();
  opponent.field.push(enemy);
  owner.field.push(unit);
  owner.hand.push(barock);
  await resolve('boot', owner, unit);
  expect(barock.currentCost).toBe(3);
  owner.cp.current = 7;
  owner.trigger.push(new Intercept(owner, 'AI-040'));
  await core.drive(owner, barock);
  expect(enemy.bp).toBe(1000);
});
test('年輪は敵の登場では発動せず加護を選ばない', async () => {
  const { core, owner, opponent, stack } = setup();
  owner.cp.current = 7;
  owner.field.push(createUnit(owner, 'AI-035'));
  owner.trigger.push(new Intercept(owner, 'AI-040'));
  const enemy = createUnit(opponent, 'AI-034');
  await core.drive(opponent, enemy);
  expect(owner.trigger.length).toBe(1);
  Effect.keyword(stack, enemy, enemy, '加護');
  await core.drive(owner, createUnit(owner, 'AI-035'));
  expect(owner.trigger.length).toBe(1);
});
test('イーブン・スケールは固着・消滅効果耐性を含む4体をデッキへ戻す', async () => {
  const { owner, opponent, resolve, stack } = setup();
  const fixed = createUnit(opponent, 'AI-036'),
    resistant = createUnit(opponent, 'AI-036');
  const units = [fixed, resistant, createUnit(opponent, 'AI-036'), createUnit(opponent, 'AI-036')];
  opponent.field.push(...units);
  Effect.keyword(stack, fixed, fixed, '固着');
  Effect.keyword(stack, resistant, resistant, '消滅効果耐性');
  await resolve('joker', owner, new Joker(owner, 'イーブン・スケール'));
  expect(opponent.field.length).toBe(0);
  for (const unit of units) expect(opponent.deck.some(c => c.id === unit.id)).toBeTrue();
});

for (const [id, expected] of Object.entries({
  '1-0-001': 0,
  '1-0-044': 1,
  '1-0-005': 2,
  '1-0-048': 3,
  'AI-036': 3,
})) {
  test('フィンカは対象の元のコストで軽減量を決める ' + id, async () => {
    const { owner, resolve } = setup();
    const unit = createUnit(owner, 'AI-035'),
      card = createUnit(owner, id);
    owner.field.push(unit);
    owner.hand.push(card);
    await resolve('boot', owner, unit);
    expect(card.currentCost).toBe(expected);
    expect(unit.active).toBeFalse();
  });
}
test('フィンカ2体で5CPを3CP、1CPへ軽減する', async () => {
  const { owner, resolve } = setup();
  const card = createUnit(owner, 'AI-036');
  owner.hand.push(card);
  for (const expected of [3, 1]) {
    const unit = createUnit(owner, 'AI-035');
    owner.field.push(unit);
    await resolve('boot', owner, unit);
    expect(card.currentCost).toBe(expected);
  }
});
