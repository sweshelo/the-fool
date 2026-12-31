import { Intercept } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-143 リグレットソウル
export const effects: CardEffects = {
  // ■リグレットソウル
  // 対戦相手のインターセプトカードの効果が発動した時、あなたは手札を1枚選んで捨てる。そうした場合、対戦相手のユニットを1体選ぶ。それを破壊する。
  // あなたのターン開始時、あなたは捨札にあるインターセプトカードを1枚ランダムで手札に加える。
  checkIntercept: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent &&
      owner.hand.length > 0 &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onIntercept: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, 'リグレットソウル', '手札を1枚捨てる\n相手ユニットを破壊');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを選択してください'
    );
    Effect.break(stack, self, card);
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },

  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.hand.length < stack.core.room.rule.player.max.hand &&
      owner.trash.some(card => card instanceof Intercept)
    );
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, 'リグレットソウル', '捨札からインターセプトカードを1枚回収');
    const [card] = EffectHelper.random(owner.trash.filter(card => card instanceof Intercept));
    if (card) Effect.move(stack, self, card, 'hand');
  },
};
