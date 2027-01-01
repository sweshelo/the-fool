import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-329 魔弓のバルバトス
export const effects: CardEffects = {
  // ■策を射る一矢
  // <span class="font_p">［▲3］</span>このユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、対戦相手は手札を1枚ランダムで捨てる。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if ((owner.purple ?? 0) < 3) return;
    const [card] = EffectHelper.random(owner.opponent.hand);
    if (!card) return;
    await System.show(stack, '策を射る一矢', '相手は手札をランダムで1枚捨てる');
    Effect.break(stack, self, card);
  },
};
