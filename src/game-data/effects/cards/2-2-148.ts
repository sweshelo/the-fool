import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-148 ダブル・シュリンカー
export const effects: CardEffects = {
  // ■ダブル・シュリンカー
  // <span class="font_p">［▲3］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、対戦相手のユニットを1体選ぶ。ターン終了時までそのユニットのBPを1／2にする。あなたはカードを1枚引く。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    (stack.processing.owner.purple ?? 0) >= 3 &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ダブル・シュリンカー', '敵1体のBPを1/2にする\nカードを1枚引く');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      'BPを1/2にするユニットを選択してください'
    );
    Effect.modifyBP(stack, stack.processing, target, -target.currentBP / 2, {
      event: 'turnEnd',
      count: 1,
    });
    EffectTemplate.draw(owner, stack.core);
  },
};
