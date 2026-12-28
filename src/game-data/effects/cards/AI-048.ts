import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate } from '..';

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

    await EffectHelper.combine(stack, [
      {
        title: '打ち上げの合図',
        description: '紫ゲージ+1',
        effect: () => Effect.modifyPurple(stack, self, owner, 1),
      },
      {
        title: '打ち上げの合図',
        description: 'カードを1枚引く',
        condition: self.lv >= 2,
        effect: () => EffectTemplate.draw(owner, stack.core),
      },
    ]);
  },
};
