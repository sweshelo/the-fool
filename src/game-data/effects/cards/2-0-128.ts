import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-128 Ｐ・レックス
export const effects: CardEffects = {
  // ■チャージ・フィリング
  // <span class="font_p">［▲1］</span>あなたのターン開始時、あなたは［あなたの紫ゲージ×1枚］カードを引き、あなたの紫ゲージを全て消費する。
  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const purple = owner.purple ?? 0;
    if (stack.source !== owner || !purple) return;
    await System.show(
      stack,
      'チャージ・フィリング',
      '[紫ゲージ×1]枚カードを引く\n紫ゲージを全て消費'
    );
    EffectHelper.repeat(purple, () => EffectTemplate.draw(owner, stack.core));
    await Effect.modifyPurple(stack, self, owner, -purple);
  },
};
