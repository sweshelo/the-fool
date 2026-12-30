import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { battleUnits } from './shared/battle';

// 2-2-032 弾切れ
export const effects: CardEffects = {
  // ■弾切れ
  // あなたのユニットが戦闘した時、戦闘中の相手ユニットに【沈黙】を与える。
  checkBattle: stack => !!battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '弾切れ', '戦闘中の相手ユニットに【沈黙】を付与');
    Effect.keyword(stack, stack.processing, battle.enemy, '沈黙');
  },
};
