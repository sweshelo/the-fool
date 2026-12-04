import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■フォルテッシモ
  // あなたのユニットが戦闘した時、ターン終了時まであなたの全てのユニットのBPを+［あなたのフィールドのユニット数×1000］する。
  checkBattle: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return [stack.source, stack.target].some(
      object => object instanceof Unit && object.owner.id === owner.id
    );
  },

  onBattle: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    const value = owner.field.length * 1000;
    await System.show(stack, 'フォルテッシモ', '味方全体のBP+[ユニット数×1000]');
    owner.field.forEach(unit =>
      Effect.modifyBP(stack, self, unit, value, { event: 'turnEnd', count: 1 })
    );
  },
};
