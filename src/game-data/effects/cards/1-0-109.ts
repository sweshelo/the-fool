import { type Unit } from '@/package/core/class/card';
import { EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-109 ユキ・ダルマン
export const effects: CardEffects = {
  // ■ドロー
  // あなたのターン終了時、カードを1枚引く。
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    if (stack.source !== owner) return;

    await System.show(stack, 'ドロー', 'カードを1枚引く');
    EffectTemplate.draw(owner, stack.core);
  },
};
