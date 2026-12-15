import type { Rule } from '@/submodule/suit/types';
import { normalizeRule } from '@/submodule/suit/matching';
import type { MatchingModeDefinition } from './types';

/**
 * Supabase が設定されていない環境（ローカル開発など）で使うモード定義。
 * 本番では DB の matching_modes テーブルの内容が使われる。
 * 内容は the-magician の supabase/migrations/006_matching_modes.sql の初期データと揃えている。
 */
export function createDefaultModes(defaultRule: Rule): MatchingModeDefinition[] {
  const base = normalizeRule(defaultRule, defaultRule);

  return [
    {
      id: 'freedom',
      displayName: 'FREEDOM',
      description: '制限なし。全カード使用可能。',
      tags: [],
      sortOrder: 10,
      enabled: true,
      consumesCredit: true,
      rule: base,
      cardRestriction: null,
      deckRestrictions: [],
      ruleModifiers: [],
    },
    {
      id: 'standard',
      displayName: 'STANDARD',
      description: 'Ver.1.2以降のカードのみ。同名カード3枚まで。',
      tags: [],
      sortOrder: 20,
      enabled: true,
      consumesCredit: true,
      rule: base,
      cardRestriction: { type: 'version', operator: '>=', value: 6 },
      deckRestrictions: [{ type: 'sameNameLimit', max: 3 }],
      ruleModifiers: [],
    },
    {
      id: 'legacy',
      displayName: 'LEGACY',
      description: 'Ver.1.4EX3以前のルール／カードプールに準拠。同名カード3枚まで。',
      tags: [],
      sortOrder: 30,
      enabled: true,
      consumesCredit: true,
      rule: normalizeRule(
        {
          ...base,
          joker: {
            suicide: true,
            single: true,
            inHand: true,
            gauge: 0,
            lifeDamage: 15,
            maxTurnEnd: 15,
            minTurnEnd: 2.5,
          },
          player: { max: { life: 7, hand: 7, trigger: 4, field: 5 } },
        },
        base
      ),
      cardRestriction: { type: 'version', operator: '<=', value: 14 },
      deckRestrictions: [{ type: 'sameNameLimit', max: 3 }],
      ruleModifiers: [],
    },
  ];
}
