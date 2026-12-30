import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-226 不意打ち
export const effects: CardEffects = {
  // ■不意打ち
  // 対戦相手のユニットがフィールドに出た時、それ以外の全てのユニットに［対戦相手のフィールドにいるユニット数×1000］ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    stack.core.players.flatMap(player => player.field).some(unit => unit !== stack.target),
  onDrive: async (stack: StackWithCard) => {
    await System.show(
      stack,
      '不意打ち',
      'フィールドに出たユニット以外に[敵ユニット数×1000]ダメージ'
    );
    for (const unit of stack.core.players.flatMap(player => player.field)) {
      if (unit !== stack.target)
        Effect.damage(
          stack,
          stack.processing,
          unit,
          stack.processing.owner.opponent.field.length * 1000
        );
    }
  },
};
