import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-245 闇取引
export const effects: CardEffects = {
  // ■闇取引
  // あなたのユニットが戦闘した時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】ターン終了時までそれのBPを+3000する。対戦相手はカードを1枚引く。
  // 【レベル2】ターン終了時までそれのBPを+3000する。お互いのプレイヤーはカードを1枚引く。
  // 【レベル3】ターン終了時までそれのBPを+3000する。あなたはカードを1枚引く。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    const { owner, lv } = stack.processing;
    switch (lv) {
      case 1:
        await System.show(stack, '闇取引', 'BP+3000\n相手はカードを1枚引く');
        EffectTemplate.draw(owner.opponent, stack.core);
        break;
      case 2:
        await System.show(stack, '闇取引', 'BP+3000\nお互いにカードを1枚引く');
        EffectTemplate.draw(owner, stack.core);
        EffectTemplate.draw(owner.opponent, stack.core);
        break;
      case 3:
        await System.show(stack, '闇取引', 'BP+3000\nカードを1枚引く');
        EffectTemplate.draw(owner, stack.core);
        break;
    }
    Effect.modifyBP(stack, stack.processing, battle.own, 3000, { event: 'turnEnd', count: 1 });
  },
};
