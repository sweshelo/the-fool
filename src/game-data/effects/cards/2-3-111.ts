import { Unit, Trigger } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-111 静御前・凛
export const effects: CardEffects = {
  // ■凛然なる心
  // このユニット以外のあなたの【舞姫】ユニットが破壊された時、あなたのデッキから1枚ランダムでトリガーゾーンにトリガーカードをセットする。
  onBreak: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      !(stack.target instanceof Unit) ||
      stack.target === self ||
      stack.target.owner !== owner ||
      !stack.target.catalog.species?.includes('舞姫') ||
      owner.trigger.length >= stack.core.room.rule.player.max.trigger
    )
      return;
    const [card] = EffectHelper.random(owner.deck.filter(card => card instanceof Trigger));
    if (!card) return;

    await System.show(stack, '凛然なる心', 'デッキからトリガーカードを1枚セット');
    Effect.move(stack, self, card, 'trigger');
  },
};
