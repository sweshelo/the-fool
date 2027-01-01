import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-134 ショックライトニング
export const effects: CardEffects = {
  // ■ショックライトニング
  // あなたのユニットがフィールドに出た時、対戦相手の全ての行動済ユニットに3000ダメージを与える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.opponent.field.some(unit => !unit.active);
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    await System.show(stack, 'ショックライトニング', '行動済の敵全体に3000ダメージ');
    self.owner.opponent.field
      .filter(unit => !unit.active)
      .forEach(unit => Effect.damage(stack, self, unit, 3000));
  },
};
