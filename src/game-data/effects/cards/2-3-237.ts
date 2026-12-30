import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-237 ビブリオフィリア
export const effects: CardEffects = {
  // ■ビブリオフィリア
  // あなたのユニットがフィールドに出た時、あなたのフィールドに青属性ユニットがいる場合、対戦相手に1ライフダメージを与える。あなたのライフを+1する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.some(unit => unit.catalog.color === Color.BLUE),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ビブリオフィリア', '相手に1ライフダメージ\nライフ+1');
    Effect.modifyLife(stack, stack.processing, owner.opponent, -1);
    Effect.modifyLife(stack, stack.processing, owner, 1);
  },
};
