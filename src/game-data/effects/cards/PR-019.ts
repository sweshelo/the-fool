import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-019 封印の壺
export const effects: CardEffects = {
  // ■封印の壺
  // あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それに【呪縛】（このユニットはターン開始時に行動権を回復しない）を与える。
  checkDrive: stack =>
    stack.source.id === stack.processing.owner.id &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '封印の壺', '【呪縛】を付与');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '【呪縛】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, stack.processing, target, '呪縛');
  },
};
