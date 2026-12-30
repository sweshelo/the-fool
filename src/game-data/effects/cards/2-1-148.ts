import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-148 ヴィランズ・オンスロート
export const effects: CardEffects = {
  // ■ヴィランズ・オンスロート
  // <span class="font_p">［▼2］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが2以下の場合、あなたのユニットと対戦相手のユニットを1体ずつ選ぶ。それらに3000ダメージを与える。
  // <span class="font_p">［▲3］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、あなたのユニットと対戦相手のユニットを1体ずつ選ぶ。それらに6000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner) &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    const damage = (owner.purple ?? 0) >= 3 ? 6000 : 3000;
    await System.show(stack, 'ヴィランズ・オンスロート', `味方1体と敵1体に${damage}ダメージ`);
    const [own] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      'ダメージを与える味方ユニットを選択してください'
    );
    const [opponent] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      'ダメージを与える敵ユニットを選択してください'
    );
    Effect.damage(stack, stack.processing, own, damage);
    Effect.damage(stack, stack.processing, opponent, damage);
  },
};
