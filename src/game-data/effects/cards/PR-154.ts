import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-154 ソードマスター
export const effects: CardEffects = {
  // 【秩序の盾】
  // ■常勝の太刀
  // あなたのターン開始時、あなたはカードを2枚引く。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '秩序の盾', '【秩序の盾】を得る');
    Effect.keyword(stack, self, self, '秩序の盾');
  },

  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;
    await System.show(stack, '常勝の太刀', 'カードを2枚引く');
    EffectHelper.repeat(2, () => EffectTemplate.draw(owner, stack.core));
  },
};
