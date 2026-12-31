import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-052 ツインボム
export const effects: CardEffects = {
  // ■ツインボム
  // あなたのユニットがフィールドに出た時、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。そうした場合、対戦相手のユニットを1体選ぶ。それに3000ダメージを与える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.opponent.trigger.length > 0 &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      'ツインボム',
      '相手のトリガーゾーンを1枚破壊\n相手ユニットに3000ダメージ'
    );
    for (const card of EffectHelper.random(owner.opponent.trigger, 1))
      Effect.break(stack, self, card);
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 3000);
  },
};
