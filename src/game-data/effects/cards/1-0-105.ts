import { type Unit } from '@/package/core/class/card';
import { EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-105 ホーローセン
export const effects: CardEffects = {
  // ■トリガードロー
  // このユニットがアタックした時、あなたはトリガーカードを1枚引く。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'トリガードロー', 'トリガーカードを1枚引く');
    EffectTemplate.reinforcements(stack, stack.processing.owner, { type: ['trigger'] });
  },
};
