import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-052 トランスフォーム
export const effects: CardEffects = {
  // ■トランスフォーム
  // あなたのユニットが戦闘した時、それの基本BPを+3000し、それがアタック中だった場合、それに【防御禁止】を与える。それがブロック中だった場合、それに【攻撃禁止】を与える。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    if (battle.own === stack.source) {
      await System.show(stack, 'トランスフォーム', '基本BP+3000\n【防御禁止】を与える');
      Effect.modifyBP(stack, stack.processing, battle.own, 3000, { isBaseBP: true });
      Effect.keyword(stack, stack.processing, battle.own, '防御禁止');
    } else {
      await System.show(stack, 'トランスフォーム', '基本BP+3000\n【攻撃禁止】を与える');
      Effect.modifyBP(stack, stack.processing, battle.own, 3000, { isBaseBP: true });
      Effect.keyword(stack, stack.processing, battle.own, '攻撃禁止');
    }
  },
};
