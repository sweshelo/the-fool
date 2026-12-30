import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-068 毒の煙霧
export const effects: CardEffects = {
  // ■毒の煙霧
  // <span class="font_p">［▲3］</span>あなたのユニットがアタックした時、あなたの紫ゲージが3以上の場合、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。あなたはカードを1枚引く。
  checkAttack: stack =>
    stack.source === stack.processing.owner &&
    (stack.processing.owner.purple ?? 0) >= 3 &&
    EffectHelper.isUnitSelectable(
      stack.core,
      unit => unit.owner === stack.processing.owner.opponent && !unit.leaving && unit.lv >= 2,
      stack.processing.owner
    ),
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '毒の煙霧', 'レベル2以上の敵1体を破壊\nカードを1枚引く');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving && unit.lv >= 2,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, stack.processing, target);
    EffectTemplate.draw(owner, stack.core);
  },
};
