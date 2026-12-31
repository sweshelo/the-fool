import { Card } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-028 絶体絶命
export const effects: CardEffects = {
  // ■絶体絶命
  // 対戦相手の効果によって対戦相手の紫ゲージが増加する効果を発動した時、対戦相手の紫ゲージを-2する。
  // あなたのターン開始時、あなたはカードを1枚引く。
  checkModifyPurple: stack => {
    const owner = stack.processing.owner;
    return (
      stack.option?.type === 'purple' &&
      stack.option.value > 0 &&
      stack.source instanceof Card &&
      stack.source.owner === owner.opponent &&
      stack.target === owner.opponent
    );
  },
  onModifyPurple: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '絶体絶命', '相手の紫ゲージ-2');
    await Effect.modifyPurple(stack, self, owner.opponent, -2);
  },

  checkTurnStart: stack => stack.source === stack.processing.owner,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '絶体絶命', 'カードを1枚引く');
    EffectTemplate.draw(owner, stack.core);
  },
};
