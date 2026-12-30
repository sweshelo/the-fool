import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-132 ソロ活動
export const effects: CardEffects = {
  // ■ソロ活動
  // あなたのターン開始時、あなたのフィールドにユニットが1体の場合、それの基本BPを+3000し、【不屈】を与える。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.field.length === 1,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ソロ活動', '基本BP+3000\n【不屈】を与える');
    const [unit] = owner.field;
    if (!unit) return;
    Effect.modifyBP(stack, stack.processing, unit, 3000, { isBaseBP: true });
    Effect.keyword(stack, stack.processing, unit, '不屈');
  },
};
