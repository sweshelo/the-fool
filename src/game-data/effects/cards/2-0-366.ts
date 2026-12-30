import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-366 力の爪痕
export const effects: CardEffects = {
  // ■力の爪痕
  // <span class="font_p">［▲3］</span>あなたのユニットが破壊された時、あなたの紫ゲージが3以上の場合、対戦相手のユニットを1体選ぶ。それを破壊する。あなたはカードを1枚引く。
  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'leaving' &&
    (stack.processing.owner.purple ?? 0) >= 3 &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onBreak: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '力の爪痕', '敵1体を破壊\nカードを1枚引く');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, stack.processing, target);
    EffectTemplate.draw(owner, stack.core);
  },
};
