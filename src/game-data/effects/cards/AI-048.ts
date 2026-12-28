import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System, EffectTemplate } from '..';

// AI-048 打ち上げの合図
// ■打ち上げの合図
// あなたのユニットがアタックした時、あなたの紫ゲージを+1する。このカードのレベルが2以上の場合、さらにあなたはカードを1枚引く。
export const effects: CardEffects = {
  checkAttack: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    return (
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      stack.target.owner === owner
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '打ち上げの合図', '紫ゲージ+1、レベル2以上で1枚引く');
    await Effect.modifyPurple(stack, self, owner, 1);
    if (self.lv >= 2) EffectTemplate.draw(owner, stack.core);
  },
};
