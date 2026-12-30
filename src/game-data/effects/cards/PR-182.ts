import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-182 光速の一閃
export const effects: CardEffects = {
  // ■光速の一閃
  // あなたのユニットがプレイヤーアタックに成功した時、対戦相手のユニットを1体選ぶ。そのユニットの行動権を消費し、【呪縛】を与える。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner.opponent &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '光速の一閃', '行動権を消費\n【呪縛】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, stack.processing, target, false);
    Effect.keyword(stack, stack.processing, target, '呪縛');
  },
};
