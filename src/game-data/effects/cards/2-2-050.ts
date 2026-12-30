import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-050 ホワイトアウト
export const effects: CardEffects = {
  // ■ホワイトアウト
  // あなたのターン開始時、対戦相手のBP8000以上のユニットを1体選ぶ。それを破壊する。そうした場合、あなたはインターセプトカードを1枚引く。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(
      stack.core,
      unit =>
        unit.owner === stack.processing.owner.opponent && !unit.leaving && unit.currentBP >= 8000,
      stack.processing.owner
    ),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      'ホワイトアウト',
      'BP8000以上の敵1体を破壊\nインターセプトカードを1枚引く'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving && unit.currentBP >= 8000,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, stack.processing, target);
    if (target.leaving?.destination === 'trash')
      EffectTemplate.reinforcements(stack, owner, { type: ['intercept'] });
  },
};
