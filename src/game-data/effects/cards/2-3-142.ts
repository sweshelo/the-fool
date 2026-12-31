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
    switch (stack.processing.lv) {
      case 1:
      case 2:
        await System.show(stack, 'ジョーカーファング', 'ジョーカーゲージ-50%\nユニットを破壊');
        Effect.modifyJokerGauge(stack, stack.processing, owner, -50);
        break;
      case 3:
        await System.show(stack, 'ジョーカーファング', 'ジョーカーゲージ-25%\nユニットを破壊');
        Effect.modifyJokerGauge(stack, stack.processing, owner, -25);
        break;
    }
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, stack.processing, target);
  },
};
