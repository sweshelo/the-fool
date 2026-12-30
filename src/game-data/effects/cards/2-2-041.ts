import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-041 クリムゾンコンツェルト
export const effects: CardEffects = {
  // ■クリムゾンコンツェルト
  // あなたのユニットがフィールドに出た時、全てのユニットに［あなたのフィールドにいるユニット数×1000］ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.field.length > 0,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'クリムゾンコンツェルト', '全ユニットに[味方ユニット数×1000]ダメージ');
    const damage = owner.field.length * 1000;
    for (const unit of stack.core.players.flatMap(player => player.field))
      Effect.damage(stack, stack.processing, unit, damage);
  },
};
