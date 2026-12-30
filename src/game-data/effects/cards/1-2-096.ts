import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-096 グループ・オペレーション
export const effects: CardEffects = {
  // ■グループ・オペレーション
  // あなたのユニットがアタックした時、ターン終了時まであなたの全てのユニットに【貫通】を与える。
  checkAttack: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.field.length > 0,
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'グループ・オペレーション', '味方全体に【貫通】を与える');
    for (const unit of owner.field)
      Effect.keyword(stack, stack.processing, unit, '貫通', { event: 'turnEnd', count: 1 });
  },
};
