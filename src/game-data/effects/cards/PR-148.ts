import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-148 仮面舞踏会
export const effects: CardEffects = {
  // ■仮面舞踏会
  // あなたのユニットがフィールドに出た時、あなたの紫ゲージを+［あなたのフィールドにいる紫属性のユニット×1］する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.some(unit => unit.catalog.color === Color.PURPLE),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '仮面舞踏会', '紫ゲージ+[味方の紫属性ユニット数×1]');
    const count = owner.field.filter(unit => unit.catalog.color === Color.PURPLE).length;
    await Effect.modifyPurple(stack, stack.processing, owner, count);
  },
};
