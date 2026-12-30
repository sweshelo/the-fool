import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-133 絶対者の理
export const effects: CardEffects = {
  // ■絶対者の理
  // あなたがプレイヤーアタックを受けた時、あなたのユニットを1体選ぶ。それをオーバークロックさせる。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner &&
    EffectHelper.isUnitSelectable(
      stack.core,
      unit => unit.owner === stack.processing.owner && !unit.leaving && unit.lv < 3,
      stack.processing.owner
    ),
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '絶対者の理', '味方1体をオーバークロック');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving && unit.lv < 3,
      'オーバークロックさせるユニットを選択してください'
    );
    Effect.clock(stack, stack.processing, target, 3 - target.lv);
  },
};
