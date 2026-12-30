import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-047 ダイヤモンドダスト
export const effects: CardEffects = {
  // ■ダイヤモンドダスト
  // あなたのユニットが戦闘した時、戦闘中の相手ユニットがレベル2以下だった場合、それに【沈黙】を与える。
  // あなたのユニットが戦闘した時、戦闘中の相手ユニットがレベル3以上だった場合、【沈黙】を与え、それを破壊する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    const target = battle.opponent;
    const destroy = target.lv >= 3;
    await System.show(
      stack,
      'ダイヤモンドダスト',
      destroy ? '戦闘相手に【沈黙】を与え破壊' : '戦闘相手に【沈黙】を与える'
    );
    Effect.keyword(stack, stack.processing, target, '沈黙');
    if (destroy) Effect.break(stack, stack.processing, target);
  },
};
