import { Card } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-247 アサルトフレイル
export const effects: CardEffects = {
  // ■アサルトフレイル
  // あなたの効果によって対戦相手のトリガーゾーンにあるカードを破壊した時、対戦相手のユニットを1体選ぶ。それに5000ダメージを与える。
  checkLost: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source instanceof Card &&
      stack.source.owner === owner &&
      stack.target instanceof Card &&
      stack.target.owner === owner.opponent &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onLost: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, 'アサルトフレイル', '相手ユニットに5000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 5000);
  },
};
