import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-042 レンジャーズ・ストライク
export const effects: CardEffects = {
  // ■レンジャーズ・ストライク
  // あなたのユニットがブロックした時、ターン終了時まであなたの全てのユニットのBPを+［あなたのユニット数×1500］する。
  checkBlock: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onBlock: async (stack: StackWithCard) => {
    await System.show(stack, 'レンジャーズ・ストライク', '味方全体のBP+[味方ユニット数×1500]');
    const field = stack.processing.owner.field;
    for (const unit of field) {
      Effect.modifyBP(stack, stack.processing, unit, field.length * 1500, {
        event: 'turnEnd',
        count: 1,
      });
    }
  },
};
