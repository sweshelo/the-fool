import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-057 呪いの贈り物
export const effects: CardEffects = {
  // ■呪いの贈り物
  // あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それのレベルを3にする。お互いのプレイヤーはインターセプトカードを1枚引く。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '呪いの贈り物',
      '敵1体のレベルを3にする\nお互いにインターセプトカードを1枚引く'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      'レベルを3にするユニットを選択してください'
    );
    Effect.clock(stack, stack.processing, target, 3 - target.lv, true);
    for (const player of [owner, owner.opponent])
      EffectTemplate.reinforcements(stack, player, { type: ['intercept'] });
  },
};
