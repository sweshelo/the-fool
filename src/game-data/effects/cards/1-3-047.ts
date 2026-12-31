import { Card, Unit } from '@/package/core/class/card';
import { EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-047 虚空への回帰
export const effects: CardEffects = {
  // ■虚空への回帰
  // 対戦相手の効果によってあなたのユニットが消滅した時、あなたはカードを2枚引く。
  // あなたのターン開始時、あなたはインターセプトカードを1枚引く。
  checkDelete: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source instanceof Card &&
      stack.source.owner === owner.opponent &&
      stack.target instanceof Unit &&
      stack.target.owner === owner
    );
  },
  onDelete: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '虚空への回帰', 'カードを2枚引く');
    EffectHelper.repeat(2, () => EffectTemplate.draw(owner, stack.core));
  },

  checkTurnStart: stack => stack.source === stack.processing.owner,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '虚空への回帰', 'インターセプトカードを1枚引く');
    EffectTemplate.reinforcements(stack, owner, { type: ['intercept'] });
  },
};
