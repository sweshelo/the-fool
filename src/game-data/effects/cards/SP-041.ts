import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// SP-041 海からの贈り物
export const effects: CardEffects = {
  // ■海からの贈り物
  // あなたのユニットがフィールドに出た時、【海洋】ユニットのカードを1枚ランダムで手札に加える。
  // あなたの【海洋】ユニットが破壊された時、あなたの捨札からユニットカードを1枚ランダムで手札に加える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.hand.length < stack.core.room.rule.player.max.hand;
  },
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '海からの贈り物', '【海洋】を1枚引く');
    EffectTemplate.reinforcements(stack, owner, { species: '海洋' });
  },

  checkBreak: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      stack.target.catalog.species?.includes('海洋') === true &&
      owner.hand.length < stack.core.room.rule.player.max.hand &&
      owner.trash.some(card => card instanceof Unit)
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '海からの贈り物', '捨札からユニットカードを1枚回収');
    const [card] = EffectHelper.random(owner.trash.filter(card => card instanceof Unit));
    if (card) Effect.move(stack, self, card, 'hand');
  },
};
