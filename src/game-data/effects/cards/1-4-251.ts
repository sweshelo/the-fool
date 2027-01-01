import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-251 戦慄の赤い眼
export const effects: CardEffects = {
  // ■戦慄の赤い眼
  // あなたのターン開始時、あなたのユニットを1体選ぶ。それを破壊する。破壊したユニットのBP以下の対戦相手の全てのユニットにターン終了時まで【防御禁止】を与える。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '戦慄の赤い眼',
      '自ユニットを破壊\n破壊したユニットのBP以下の敵全体に【防御禁止】を与える'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, stack.processing, target);
    for (const unit of owner.opponent.field.filter(unit => unit.currentBP <= target.currentBP))
      Effect.keyword(stack, stack.processing, unit, '防御禁止', { event: 'turnEnd', count: 1 });
  },
};
