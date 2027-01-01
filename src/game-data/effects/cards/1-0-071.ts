import { Parry } from '@/package/core/class/parry';
import { EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-071 タクティクスエンド
export const effects: CardEffects = {
  // ■タクティクスエンド
  // あなたのユニットが戦闘した時、戦闘終了時までお互いのプレイヤーは全ての効果を発動できない。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    await System.show(stack, 'タクティクスエンド', '全ての効果を発動できない');
    throw new Parry(stack.processing);
  },
};
