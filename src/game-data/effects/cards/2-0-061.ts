import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-061 勇者の号令
export const effects: CardEffects = {
  // ■勇者の号令
  // 対戦相手のユニットがアタックした時、あなたの行動済ユニットからランダムで1体の行動権を回復し、それの基本BPを+2000する。
  checkAttack: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.field.some(unit => !unit.active),
  onAttack: async (stack: StackWithCard) => {
    await System.show(stack, '勇者の号令', 'ランダムで1体の行動権を回復\n基本BP+2000');
    const [target] = EffectHelper.random(stack.processing.owner.field.filter(unit => !unit.active));
    if (!target) return;
    Effect.activate(stack, stack.processing, target, true);
    Effect.modifyBP(stack, stack.processing, target, 2000, { isBaseBP: true });
  },
};
