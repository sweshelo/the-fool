import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-149 フェアウェル・ソング
export const effects: CardEffects = {
  // ■フェアウェル・ソング
  // <span class="font_p">［▲3］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、対戦相手のコスト3以下のユニットを1体選ぶ。それの行動権を消費させる。あなたはカードを1枚引く。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    (stack.processing.owner.purple ?? 0) >= 3 &&
    EffectHelper.isUnitSelectable(
      stack.core,
      unit =>
        unit.owner === stack.processing.owner.opponent && !unit.leaving && unit.catalog.cost <= 3,
      stack.processing.owner
    ),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      'フェアウェル・ソング',
      'コスト3以下の敵1体の行動権を消費\nカードを1枚引く'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving && unit.catalog.cost <= 3,
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, stack.processing, target, false);
    EffectTemplate.draw(owner, stack.core);
  },
};
