import { describe, expect, test } from 'bun:test';
import { config } from '@/config';
import catalog from '@/game-data/catalog';
import {
  DEFAULT_DEBUG_RULE,
  isDebugActionAllowed,
  normalizeRule,
  parseMatchingModeRow,
} from '@/submodule/suit/matching';
import { createDefaultModes } from './default-modes';
import { MatchingManager } from './matching-manager';
import type { MatchingModeDefinition, QueuedPlayer } from './types';

const modes = createDefaultModes(config.game);
function getMode(id: string): MatchingModeDefinition {
  const mode = modes.find(m => m.id === id);
  if (!mode) throw new Error(`mode ${id} not found`);
  return mode;
}

/** 条件に合うカードを、同名カードが3枚以内になるよう40枚集める */
function buildDeck(predicate: (version: number) => boolean): string[] {
  const nameCounts = new Map<string, number>();
  const ids: string[] = [];
  for (const card of catalog.values()) {
    if (ids.length >= 40) break;
    if (card.type === 'joker' || !predicate(card.info.version)) continue;
    const count = nameCounts.get(card.name) ?? 0;
    if (count >= 3) continue;
    nameCounts.set(card.name, count + 1);
    ids.push(card.id);
  }
  return ids;
}

/** テストではソケットを使わないので null を渡す */
function queued(id: string, cards: string[]): QueuedPlayer<null> {
  return {
    id,
    socket: null,
    player: { id, name: id, deck: { cards, jokers: [] } },
    queuedAt: Date.now(),
  };
}

describe('マッチングモード', () => {
  test('DB の行を解析し、欠けたルール項目を既定値で補う', () => {
    const parsed = parseMatchingModeRow(
      {
        id: 'custom',
        display_name: 'カスタム',
        description: '',
        tags: [{ text: '無料', color: 'blue' }],
        sort_order: 1,
        enabled: true,
        consumes_credit: false,
        rule: { system: { round: 5 }, player: {}, misc: {}, joker: {} },
        card_restriction: { type: 'version', operator: '>=', value: 6 },
        deck_restrictions: [{ type: 'sameNameLimit', max: 2 }],
        rule_modifiers: [{ id: 'extraDrawOnTurnStart', params: { count: 2 } }],
      },
      config.game
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.rule.system.round).toBe(5);
    expect(parsed.value.rule.system.turnTime).toBe(config.game.system.turnTime);
    expect(parsed.value.rule.debug?.enable).toBe(false);
    expect(parsed.value.ruleModifiers).toEqual([
      { id: 'extraDrawOnTurnStart', params: { count: 2, turns: 'even' } },
    ]);
  });

  test('不正な制限や未登録の特殊ルールを持つ行は拒否する', () => {
    const base = {
      id: 'bad',
      display_name: 'bad',
      rule: { system: {}, player: {}, misc: {}, joker: {} },
    };
    expect(
      parseMatchingModeRow(
        { ...base, card_restriction: { type: 'version', operator: '!=' } },
        config.game
      ).ok
    ).toBe(false);
    expect(
      parseMatchingModeRow(
        { ...base, rule_modifiers: [{ id: 'unknown', params: {} }] },
        config.game
      ).ok
    ).toBe(false);
    expect(
      parseMatchingModeRow(
        { ...base, rule_modifiers: [{ id: 'extraDrawOnTurnStart', params: { count: 99 } }] },
        config.game
      ).ok
    ).toBe(false);
    expect(parseMatchingModeRow({ ...base, id: 'Bad Id' }, config.game).ok).toBe(false);
  });

  test('debug.actions を false にするとデバッグ操作は許可されない', () => {
    const revealOnly = normalizeRule(
      {
        ...config.game,
        debug: { enable: true, actions: false, reveal: { opponent: { hand: true } } },
      },
      config.game
    );
    expect(isDebugActionAllowed(revealOnly)).toBe(false);
    expect(revealOnly.debug?.reveal.opponent.hand).toBe(true);
    // actions 省略時は従来どおり enable に従う
    expect(
      isDebugActionAllowed({ debug: { enable: true, reveal: DEFAULT_DEBUG_RULE.reveal } })
    ).toBe(true);
  });
});

describe('MatchingManager', () => {
  test('モードの条件を満たさないデッキはキューに入れない', () => {
    const manager = new MatchingManager<null>();
    const oldDeck = buildDeck(v => v < 6);
    expect(oldDeck.length).toBe(40);
    const result = manager.join(getMode('standard'), queued('a', oldDeck));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toBe('card_restriction_violation');
  });

  test('同じモードに2人揃うとマッチする', () => {
    const manager = new MatchingManager<null>();
    const deck = buildDeck(() => true);
    const first = manager.join(getMode('freedom'), queued('a', deck));
    expect(first.success && !first.matched).toBe(true);
    const second = manager.join(getMode('freedom'), queued('b', deck));
    expect(second.success && second.matched).toBe(true);
    expect(manager.getQueueSizes(['freedom'])).toEqual({ freedom: 0 });
  });

  test('受け付けなくなったモードや条件を満たさなくなったデッキの待機者を外す', () => {
    const manager = new MatchingManager<null>();
    const deck = buildDeck(v => v >= 6 && v <= 14);
    expect(deck.length).toBe(40);
    manager.join(getMode('freedom'), queued('a', deck));
    manager.join(getMode('standard'), queued('b', deck));

    const tightened: MatchingModeDefinition = {
      ...getMode('standard'),
      cardRestriction: { type: 'version', operator: '>', value: 14 },
    };
    const evicted = manager.syncModes([tightened]);

    expect(evicted.map(e => [e.player.id, e.reason]).sort()).toEqual([
      ['a', 'mode_unavailable'],
      ['b', 'deck_invalid'],
    ]);
    expect(manager.isInQueue('a')).toBe(false);
    expect(manager.isInQueue('b')).toBe(false);
  });
});
