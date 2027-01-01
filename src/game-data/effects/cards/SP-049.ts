import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// SP-049 レリックレイダー
export const effects: CardEffects = {
  // ■レリックレイダー
  // あなたのユニットが戦闘した時、戦闘中の相手のユニットに1000ダメージを与える。それがアタック中だった場合、ターン終了時まであなたの戦闘ユニットのBPを+3000する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await EffectHelper.combine(stack, [
      {
        title: 'レリックレイダー',
        description: '戦闘中の相手ユニットに1000ダメージ',
        effect: () => Effect.damage(stack, stack.processing, battle.opponent, 1000),
      },
      {
        title: 'レリックレイダー',
        description: 'BP+3000',
        condition: battle.opponent === stack.source,
        effect: () =>
          Effect.modifyBP(stack, stack.processing, battle.own, 3000, {
            event: 'turnEnd',
            count: 1,
          }),
      },
    ]);
  },
};
