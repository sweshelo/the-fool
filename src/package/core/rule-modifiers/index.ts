import type { Core } from '../index';
import type { RuleModifierConfig, RuleModifierParamValue } from '@/submodule/suit/types';
import { RULE_MODIFIER_DEFINITIONS } from '@/submodule/suit/matching';

type Params = Record<string, RuleModifierParamValue>;

/**
 * 特殊ルールの実装
 *
 * 特殊ルールはマッチングモードの rule_modifiers で有効にする。
 * 定義（ID・表示名・パラメータ）は suit の matching/modifiers.ts にあり、
 * パラメータは DB から読み込む時点で定義に沿って検証済み。
 *
 * 新しい特殊ルールを追加する手順:
 * 1. suit の RULE_MODIFIER_DEFINITIONS に定義を追加する
 * 2. ここに同じ ID で実装を登録する（必要ならフックを増やし、game-flow から呼ぶ）
 */
export interface RuleModifierImplementation {
  /** ターン開始時、通常のドローの後に呼ばれる */
  onTurnStartAfterDraw?: (core: Core, params: Params) => void;
}

function numberParam(params: Params, key: string, fallback: number): number {
  const value = params[key];
  return typeof value === 'number' ? value : fallback;
}

function stringParam(params: Params, key: string, fallback: string): string {
  const value = params[key];
  return typeof value === 'string' ? value : fallback;
}

const implementations = new Map<string, RuleModifierImplementation>([
  [
    'extraDrawOnTurnStart',
    {
      onTurnStartAfterDraw(core, params) {
        const turns = stringParam(params, 'turns', 'all');
        if (turns === 'even' && core.turn % 2 !== 0) return;
        if (turns === 'odd' && core.turn % 2 !== 1) return;

        const turnPlayer = core.getTurnPlayer();
        let drawn = 0;
        for (let i = 0; i < numberParam(params, 'count', 1); i++) {
          if (turnPlayer.hand.length >= core.room.rule.player.max.hand) break;
          turnPlayer.draw();
          drawn++;
        }
        if (drawn > 0) core.room.soundEffect('draw');
      },
    },
  ],
]);

/** 特殊ルールの実装が登録されているか */
export function hasRuleModifierImplementation(id: string): boolean {
  return implementations.has(id);
}

/** suit に定義があるのに実装がない特殊ルールの ID（起動時の確認用） */
export function findUnimplementedRuleModifiers(): string[] {
  return RULE_MODIFIER_DEFINITIONS.map(def => def.id).filter(
    id => !hasRuleModifierImplementation(id)
  );
}

/** ターン開始時（通常のドローの後）の特殊ルールを適用する */
export function applyTurnStartAfterDrawModifiers(
  core: Core,
  modifiers: RuleModifierConfig[]
): void {
  for (const modifier of modifiers) {
    implementations.get(modifier.id)?.onTurnStartAfterDraw?.(core, modifier.params);
  }
}
