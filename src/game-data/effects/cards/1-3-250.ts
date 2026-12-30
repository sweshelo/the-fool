import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-250 熾烈なる進撃
export const effects: CardEffects = {
  // ■熾烈なる進撃
  // あなたのユニットがプレイヤーアタックに成功した時、あなたのユニットを1体選ぶ。それの行動権を回復する。あなたは1ライフダメージを受ける。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner.opponent &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner),
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '熾烈なる進撃', '行動権を回復\n1ライフダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '行動権を回復するユニットを選択してください'
    );
    Effect.activate(stack, stack.processing, target, true);
    Effect.modifyLife(stack, stack.processing, owner, -1);
  },
};
