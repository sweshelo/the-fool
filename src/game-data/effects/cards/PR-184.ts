import type { KeywordEffect } from '@/submodule/suit/types';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-184 マジカル・プランター
export const effects: CardEffects = {
  // ■マジカル・プランター
  // 対戦相手のユニットがアタックした時、あなたのユニットを1体選ぶ。それの行動権を回復し、基本BPを+1000し、【不屈】、【貫通】、【セレクトハック】から1つをランダムで与える。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent && EffectHelper.isUnitSelectable(stack.core, 'owns', owner)
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const [keyword] = EffectHelper.random<KeywordEffect>(['不屈', '貫通', 'セレクトハック']);
    if (!keyword) return;

    await System.show(
      stack,
      'マジカル・プランター',
      `行動権を回復、基本BP+1000\n【${keyword}】を付与`
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '行動権を回復するユニットを選択してください'
    );
    Effect.activate(stack, self, target, true);
    Effect.modifyBP(stack, self, target, 1000, { isBaseBP: true });
    Effect.keyword(stack, self, target, keyword);
  },
};
