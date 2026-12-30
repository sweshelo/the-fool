import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-243 グロウウィルス
export const effects: CardEffects = {
  // ■グロウウィルス
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのターン終了時、対戦相手のユニットを1体選ぶ。それのレベルを+1する。
  checkTurnEnd: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onTurnEnd: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'グロウウィルス', '敵1体のレベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, stack.processing, target, 1);
  },
};
