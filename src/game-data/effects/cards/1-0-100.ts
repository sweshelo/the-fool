import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-100 逆転の大竜巻
export const effects: CardEffects = {
  // ■逆転の大竜巻
  // 対戦相手のユニットがアタックした時、あなたの全てのユニットの行動権を回復する。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner.opponent && owner.field.some(unit => !unit.active);
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '逆転の大竜巻', '味方全体の行動権を回復');
    owner.field.forEach(unit => Effect.activate(stack, self, unit, true));
  },
};
