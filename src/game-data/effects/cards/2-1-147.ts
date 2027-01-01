import { Parry } from '@/package/core/class/parry';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-147 騎士団の誇り
export const effects: CardEffects = {
  // ■騎士団の誇り
  // <span class="font_p">［▲3］</span>あなたのユニットが戦闘した時、あなたの紫ゲージが3以上の場合、ターン終了時までそれのBPを+2000する。この効果が発動した時、戦闘終了時までお互いのプレイヤーは全ての効果を発動できない。
  checkBattle: stack =>
    (stack.processing.owner.purple ?? 0) >= 3 && !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const units = EffectHelper.battleUnits(stack);
    if (!units) return;
    await System.show(stack, '騎士団の誇り', 'BP+2000\n全ての効果を発動できない');
    Effect.modifyBP(stack, self, units.own, 2000, { event: 'turnEnd', count: 1 });
    throw new Parry(self);
  },
};
