import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-048 神罰の杖
export const effects: CardEffects = {
  // ■神罰の杖
  // あなたのユニットがプレイヤーアタックに成功した時、対戦相手のユニットを1体選ぶ。それを消滅させる。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner.opponent &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '神罰の杖', '敵1体を消滅');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '消滅させるユニットを選択してください'
    );
    Effect.delete(stack, stack.processing, target);
  },
};
