import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-116 Ｓ・レックス
export const effects: CardEffects = {
  // 【固着】
  // ■メガソーラー・チャージ
  // あなたのターン開始時、手札が7枚になるまでカードを引く。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '固着', '相手の効果で手札に戻らない');
    Effect.keyword(stack, self, self, '固着');
  },

  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    if (stack.source !== owner || owner.hand.length >= 7) return;

    await System.show(stack, 'メガソーラー・チャージ', '手札が7枚になるまで引く');
    EffectHelper.repeat(7 - owner.hand.length, () => EffectTemplate.draw(owner, stack.core));
  },
};
