import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-025 水鏡の歌姫ネリネ
// ■ひとり二重唱
// このユニットがフィールドに出た時、あなたの捨札にある［水鏡の歌姫ネリネ］を1枚手札に加える。
// ■三幕のアリア
// このユニットがオーバークロックした時、対戦相手は手札を2枚ランダムで捨てる。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const card = owner.trash.find(card => card.catalog.name === self.catalog.name);
    if (!card) return;
    await System.show(stack, 'ひとり二重唱', '捨札から[水鏡の歌姫ネリネ]を1枚回収');
    Effect.move(stack, self, card, 'hand');
  },
  onOverclockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (!opponent.hand.length) return;
    await System.show(stack, '三幕のアリア', '相手の手札をランダムで2枚破壊');
    EffectHelper.random(opponent.hand, 2).forEach(card => Effect.handes(stack, self, card));
  },
};
