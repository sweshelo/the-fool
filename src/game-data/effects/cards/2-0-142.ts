import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-142 死神の帳簿
export const effects: CardEffects = {
  // ■死神の帳簿
  // あなたのユニットがフィールドに出た時、あなたの捨札に青属性のカードが5枚以上ある場合、対戦相手のユニットを1体選ぶ。それを破壊する。あなたの捨札を全てデッキに戻す。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.trash.filter(card => card.catalog.color === Color.BLUE).length >= 5 &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '死神の帳簿', '相手ユニットを破壊\n捨札を全てデッキに戻す');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
    for (const card of owner.trash) Effect.move(stack, self, card, 'deck');
  },
};
