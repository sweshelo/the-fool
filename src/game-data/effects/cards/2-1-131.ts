import { Card } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-131 狡猾なる欲望
export const effects: CardEffects = {
  // ■狡猾なる欲望
  // 対戦相手の効果によって対戦相手のCPが増加した時、対戦相手のCPを-3する。あなたはカードを1枚引く。
  checkModifyCP: stack => {
    const opponent = stack.processing.owner.opponent;
    return (
      stack.option?.type === 'cp' &&
      stack.option.value > 0 &&
      stack.source instanceof Card &&
      stack.source.owner === opponent &&
      stack.target === opponent
    );
  },
  onModifyCP: async (stack: StackWithCard) => {
    const self = stack.processing;
    await System.show(stack, '狡猾なる欲望', '相手のCP-3\nカードを1枚引く');
    Effect.modifyCP(stack, self, self.owner.opponent, -3);
    EffectTemplate.draw(self.owner, stack.core);
  },
};
