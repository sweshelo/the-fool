import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-325 清めの衣
export const effects: CardEffects = {
  // ■清めの衣
  // 対戦相手のターン開始時、あなたのフィールドにユニットが1体の場合、ターン終了時までそれに【不滅】を与える。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner.opponent && stack.processing.owner.field.length === 1,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '清めの衣', '【不滅】を与える');
    const [unit] = owner.field;
    if (unit) Effect.keyword(stack, stack.processing, unit, '不滅', { event: 'turnEnd', count: 1 });
  },
};
