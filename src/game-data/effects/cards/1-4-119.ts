import type { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-119 常夏のサンビスタ
export const effects: CardEffects = {
  // 【不屈】
  // ■きまぐれパッション
  // あなたのターン終了時、ラウンド数が奇数の場合、あなたのデッキにある緑属性のインターセプトカードを1枚ランダムで手札に加える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '不屈', '【不屈】を得る');
    Effect.keyword(stack, self, self, '不屈');
  },

  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner || stack.core.round % 2 === 0) return;
    if (owner.hand.length >= stack.core.room.rule.player.max.hand) return;
    const cards = owner.deck.filter(
      card => card.catalog.type === 'intercept' && card.catalog.color === Color.GREEN
    );
    const [card] = EffectHelper.random(cards);
    if (!card) return;
    await System.show(stack, 'きまぐれパッション', '緑属性のインターセプトカードを1枚手札に加える');
    Effect.move(stack, self, card, 'hand');
  },
};
