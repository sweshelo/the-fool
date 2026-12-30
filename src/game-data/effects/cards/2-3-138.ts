import type { KeywordEffect } from '@/submodule/suit/types';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-138 パーフェクト・ストーム
export const effects: CardEffects = {
  // ■パーフェクト・ストーム
  // 対戦相手のユニットがアタックした時、対戦相手のユニットを1体選ぶ。それにターン終了時まで【攻撃禁止】【進化禁止】【撤退禁止】を与える。
  checkAttack: stack =>
    stack.source.id === stack.processing.owner.opponent.id &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      'パーフェクト・ストーム',
      'ターン終了時まで【攻撃禁止】【進化禁止】【撤退禁止】を付与'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '能力を与えるユニットを選択してください'
    );
    const keywords: KeywordEffect[] = ['攻撃禁止', '進化禁止', '撤退禁止'];
    for (const keyword of keywords) {
      Effect.keyword(stack, stack.processing, target, keyword, { event: 'turnEnd', count: 1 });
    }
  },
};
