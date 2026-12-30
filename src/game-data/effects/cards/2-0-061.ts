import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-061 勇者の号令
export const effects: CardEffects = {
  // ■勇者の号令
  // 対戦相手のユニットがアタックした時、あなたの行動済ユニットからランダムで1体の行動権を回復し、それの基本BPを+2000する。
  checkAttack: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.field.some(unit => !unit.active && !unit.leaving),
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '勇者の号令',
      '行動済みの味方1体の行動権をランダムに回復\n基本BP+2000'
    );
    const [target] = EffectHelper.random(owner.field.filter(unit => !unit.active && !unit.leaving));
    if (!target) return;
    Effect.activate(stack, stack.processing, target, true);
    Effect.modifyBP(stack, stack.processing, target, 2000, { isBaseBP: true });
  },
};
