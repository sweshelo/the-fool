import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-142 ジョーカーファング
export const effects: CardEffects = {
  // ■ジョーカーファング
  // あなたのユニットがアタックした時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1～2】あなたのジョーカーゲージを-50%する。そうした場合、対戦相手のユニットを1体選ぶ。それを破壊する。
  // 【レベル3】あなたのジョーカーゲージを-25%する。そうした場合、対戦相手のユニットを1体選ぶ。それを破壊する。
  checkAttack: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.joker.gauge >= (stack.processing.lv === 3 ? 25 : 50) &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    const cost = stack.processing.lv === 3 ? 25 : 50;
    await System.show(stack, 'ジョーカーファング', `ジョーカーゲージ-${cost}%\n敵1体を破壊`);
    Effect.modifyJokerGauge(stack, stack.processing, owner, -cost);
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, stack.processing, target);
  },
};
