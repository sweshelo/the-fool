import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-069 魔人の羽化
export const effects: CardEffects = {
  // ■魔人の羽化
  // <span class="font_p">［▼2］</span>あなたのユニットが戦闘した時、あなたの紫ゲージが2以下の場合、ターン終了時までそれのBPを+2000する。
  // <span class="font_p">［▲3］</span>あなたのユニットが戦闘した時、あなたの紫ゲージが3以上の場合、ターン終了時までそれのBPを+4000する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;
    if ((stack.processing.owner.purple ?? 0) >= 3) {
      await System.show(stack, '魔人の羽化', 'BP+4000');
      Effect.modifyBP(stack, stack.processing, battle.own, 4000, { event: 'turnEnd', count: 1 });
    } else {
      await System.show(stack, '魔人の羽化', 'BP+2000');
      Effect.modifyBP(stack, stack.processing, battle.own, 2000, { event: 'turnEnd', count: 1 });
    }
  },
};
