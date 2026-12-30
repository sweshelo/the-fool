import { Effect, EffectHelper } from '..';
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

    await EffectHelper.combine(stack, [
      {
        title: 'ダイヤモンドダスト',
        description: '戦闘中の相手ユニットに【沈黙】を与える',
        effect: () => Effect.keyword(stack, stack.processing, battle.opponent, '沈黙'),
      },
      {
        title: 'ダイヤモンドダスト',
        description: '戦闘中の相手ユニットを破壊',
        condition: battle.opponent.lv >= 3,
        effect: () => Effect.break(stack, stack.processing, battle.opponent),
      },
    ]);
  },
};
