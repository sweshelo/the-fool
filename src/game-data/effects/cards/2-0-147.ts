import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-147 チェイン・オブ・マリス
export const effects: CardEffects = {
  // ■チェイン・オブ・マリス
  // <span class="font_p">［▲3］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、対戦相手のユニットを1体選ぶ。それを対戦相手の手札に戻す。あなたはカードを1枚引く。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    (stack.processing.owner.purple ?? 0) >= 3 &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'チェイン・オブ・マリス', '敵1体を手札に戻す\nカードを1枚引く');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, stack.processing, target, 'hand');
    EffectTemplate.draw(owner, stack.core);
  },
};
