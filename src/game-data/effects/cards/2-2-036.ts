import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-036 強化装甲
export const effects: CardEffects = {
  // ■強化装甲
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたの【機械】ユニットがフィールドに出た時、それの基本BPを+2000する。
  // あなたの【機械】ユニットが戦闘した時、ターン終了時までそれのBPを+2000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.catalog.species?.includes('機械') === true,
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '強化装甲', '基本BP+2000');
    Effect.modifyBP(stack, stack.processing, stack.target, 2000, { isBaseBP: true });
  },

  checkBattle: stack =>
    EffectHelper.battleUnits(stack)?.own.catalog.species?.includes('機械') === true,
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;
    await System.show(stack, '強化装甲', 'BP+2000');
    Effect.modifyBP(stack, stack.processing, battle.own, 2000, { event: 'turnEnd', count: 1 });
  },
};
