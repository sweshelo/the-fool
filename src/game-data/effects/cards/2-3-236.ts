import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-236 猛犬注意！
export const effects: CardEffects = {
  // ■猛犬注意！
  // あなたのユニットがフィールドに出た時、あなたのフィールドに緑属性ユニットがいる場合、あなたの全てのユニットの基本BPを+3000する。そうした場合、全てのユニットに3000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.some(unit => unit.catalog.color === Color.GREEN),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '猛犬注意！', '味方全体の基本BP+3000\n全ユニットに3000ダメージ');
    for (const unit of owner.field) {
      Effect.modifyBP(stack, stack.processing, unit, 3000, { isBaseBP: true });
    }
    for (const unit of stack.core.players.flatMap(player => player.field))
      Effect.damage(stack, stack.processing, unit, 3000);
  },
};
