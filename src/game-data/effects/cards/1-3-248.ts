import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-248 強さの代償
export const effects: CardEffects = {
  // ■強さの代償
  // あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。あなたは2ライフダメージを受ける。選んだユニットに6000ダメージを与える。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '強さの代償', '2ライフダメージ\n敵1体に6000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '6000ダメージを与えるユニットを選択してください'
    );
    Effect.modifyLife(stack, stack.processing, owner, -2);
    Effect.damage(stack, stack.processing, target, 6000);
  },
};
