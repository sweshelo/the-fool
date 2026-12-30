import type { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-077 芳春のウズメ
export const effects: CardEffects = {
  // ■奮起の舞
  // あなたの緑属性ユニットが戦闘した時、そのユニットの基本BPを+1000する。
  onBattle: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle || battle.own.catalog.color !== Color.GREEN) return;
    await System.show(stack, '奮起の舞', '戦闘中の味方の基本BP+1000');
    Effect.modifyBP(stack, self, battle.own, 1000, { isBaseBP: true });
  },
};
