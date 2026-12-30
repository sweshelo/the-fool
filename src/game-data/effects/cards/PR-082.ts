import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-082 大猿帝の咆哮
export const effects: CardEffects = {
  // ■大猿帝の咆哮
  // あなたの【獣】ユニットがフィールドに出た時、対戦相手の全てのユニットに［あなたのフィールドにいる【獣】×1000］ダメージを与える。
  // あなたのユニットが戦闘した時、ターン終了時まであなたの全てのユニットのBPを+3000する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    await System.show(stack, '大猿帝の咆哮', '味方全体のBP+3000');
    for (const unit of stack.processing.owner.field) {
      Effect.modifyBP(stack, stack.processing, unit, 3000, { event: 'turnEnd', count: 1 });
    }
  },
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      stack.target.catalog.species?.includes('獣') &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      owner.opponent.field.length > 0
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    const count = owner.field.filter(unit => unit.catalog.species?.includes('獣')).length;
    await System.show(stack, '大猿帝の咆哮', '敵全体に[【獣】×1000]ダメージ');
    for (const unit of owner.opponent.field)
      Effect.damage(stack, stack.processing, unit, count * 1000);
  },
};
