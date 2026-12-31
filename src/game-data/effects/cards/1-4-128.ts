import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-128 光の牢獄
export const effects: CardEffects = {
  // ■光の牢獄
  // あなたの黄属性ユニットがアタックした時、全ての【固着】または【無我の境地】の効果を発動しているユニットを消滅させる。
  checkAttack: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    stack.target.catalog.color === Color.YELLOW &&
    stack.core.players
      .flatMap(player => player.field)
      .some(unit => unit.hasKeyword('固着') || unit.hasKeyword('無我の境地')),
  onAttack: async (stack: StackWithCard) => {
    await System.show(stack, '光の牢獄', '【固着】か【無我の境地】を持つ全ユニットを消滅');
    for (const unit of stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.hasKeyword('固着') || unit.hasKeyword('無我の境地'))) {
      Effect.delete(stack, stack.processing, unit);
    }
  },
};
