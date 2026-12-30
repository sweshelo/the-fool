import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-242 レベルアブソーバー
export const effects: CardEffects = {
  // ■レベルアブソーバー
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのターン終了時、ユニットを1体選ぶ。それのレベルを-1する。
  checkTurnEnd: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'all', stack.processing.owner),
  onTurnEnd: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'レベルアブソーバー', 'ユニット1体のレベル-1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => !unit.leaving,
      'レベルを下げるユニットを選択してください'
    );
    Effect.clock(stack, stack.processing, target, -1);
  },
};
