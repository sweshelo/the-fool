import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-053 魔炎の決意
export const effects: CardEffects = {
  // ■魔炎の決意
  // あなたのユニットが戦闘した時、それがアタック中だった場合、ターン終了時までそれのBPを+3000する。
  // あなたの【悪魔】ユニットがブロックした時、ターン終了時まであなたの全ての【悪魔】ユニットのBPを+3000する。
  checkBattle: stack => {
    const battle = EffectHelper.battleUnits(stack);
    return battle && battle.own === stack.source;
  },
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '魔炎の決意', 'BP+3000');
    Effect.modifyBP(stack, stack.processing, battle.own, 3000, { event: 'turnEnd', count: 1 });
  },
  checkBlock: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.catalog.species?.includes('悪魔'),
  onBlock: async (stack: StackWithCard) => {
    await System.show(stack, '魔炎の決意', '味方の【悪魔】ユニットのBP+3000');
    for (const unit of stack.processing.owner.field.filter(unit =>
      unit.catalog.species?.includes('悪魔')
    )) {
      Effect.modifyBP(stack, stack.processing, unit, 3000, { event: 'turnEnd', count: 1 });
    }
  },
};
