import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-229 わが終りにわが始りあり
export const effects: CardEffects = {
  // ■わが終りにわが始りあり
  // ユニットがフィールドに出た時、対戦相手のトリガーゾーンにカードがある場合、あなたのユニットを1体選ぶ。それに5000ダメージを与える。そうした場合、対戦相手のトリガーゾーンにあるカードをランダムで1枚破壊する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      owner.opponent.trigger.length > 0 && EffectHelper.isUnitSelectable(stack.core, 'owns', owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      'わが終りにわが始りあり',
      '自ユニットに5000ダメージ\n相手のトリガーゾーンを1枚破壊'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      'ダメージを与えるユニットを選択してください'
    );
    const before = target.currentBP;
    Effect.damage(stack, self, target, 5000);
    if (target.currentBP < before) {
      for (const card of EffectHelper.random(owner.opponent.trigger, 1))
        Effect.break(stack, self, card);
    }
  },
};
