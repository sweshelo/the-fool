import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-040 スタン・ショック
export const effects: CardEffects = {
  // ■スタン・ショック
  // あなたのユニットが戦闘した時、戦闘中の対戦相手のユニットの行動権を消費する。
  // それがブロック中だった場合、戦闘中の対戦相手のユニットに【呪縛】を与える。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await EffectHelper.combine(stack, [
      {
        title: 'スタン・ショック',
        description: '戦闘中の相手ユニットの行動権を消費',
        effect: () => Effect.activate(stack, stack.processing, battle.opponent, false),
      },
      {
        title: 'スタン・ショック',
        description: '【呪縛】を与える',
        condition: battle.opponent === stack.target,
        effect: () => Effect.keyword(stack, stack.processing, battle.opponent, '呪縛'),
      },
    ]);
  },
};
