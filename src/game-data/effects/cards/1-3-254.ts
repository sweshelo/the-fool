import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-254 ルクスアーマー
export const effects: CardEffects = {
  // ■ルクスアーマー
  // あなたのユニットがブロックした時、ターン終了時まであなたの全てのユニットのBPを+2000する。
  checkBlock: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onBlock: async (stack: StackWithCard) => {
    await System.show(stack, 'ルクスアーマー', '味方全体のBP+2000');
    for (const unit of stack.processing.owner.field) {
      Effect.modifyBP(stack, stack.processing, unit, 2000, { event: 'turnEnd', count: 1 });
    }
  },
};
