import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-093 セレニティナース
export const effects: CardEffects = {
  // ■躯に手向け
  // このユニット以外のあなたの【天使】ユニットが効果によって破壊されるたび、対戦相手は手札を1枚ランダムで捨てる。
  // ■ラストナースコール
  // このユニットが破壊された時、あなたの捨札にある【天使】ユニットのカードを1枚ランダムで手札に加える。
  onBreak: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      !(stack.target instanceof Unit) ||
      stack.target === self ||
      stack.target.owner !== owner ||
      !stack.target.catalog.species?.includes('天使') ||
      !EffectHelper.isBreakByEffect(stack)
    )
      return;
    const [card] = EffectHelper.random(owner.opponent.hand);
    if (!card) return;
    await System.show(stack, '躯に手向け', '相手は手札をランダムで1枚捨てる');
    Effect.break(stack, self, card);
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(
      owner.trash.filter(card => card.catalog.species?.includes('天使'))
    );
    if (!card || !(owner.hand.length < stack.core.room.rule.player.max.hand)) return;
    await System.show(stack, 'ラストナースコール', '捨札から【天使】を1枚回収');
    Effect.move(stack, self, card, 'hand');
  },
};
