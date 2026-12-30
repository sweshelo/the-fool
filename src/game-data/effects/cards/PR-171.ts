import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-171 ワールド・デストロイヤー
export const effects: CardEffects = {
  // ■ワールド・デストロイヤー
  // あなたのユニットがアタックした時、またはプレイヤーアタックに成功した時、それのレベルを+2する。
  checkAttack: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.lv < 3,
  onAttack: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, 'ワールド・デストロイヤー', 'レベル+2');
    Effect.clock(stack, stack.processing, stack.target, 2);
  },

  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner.opponent &&
    stack.source instanceof Unit &&
    EffectHelper.presence(stack, stack.source) === 'present' &&
    stack.source.lv < 3,
  onPlayerAttack: async (stack: StackWithCard) => {
    if (!(stack.source instanceof Unit)) return;
    await System.show(stack, 'ワールド・デストロイヤー', 'レベル+2');
    Effect.clock(stack, stack.processing, stack.source, 2);
  },
};
