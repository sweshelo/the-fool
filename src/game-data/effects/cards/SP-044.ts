import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// SP-044 月想の眠り姫
export const effects: CardEffects = {
  // ■月想の眠り姫
  // <span class="font_p">［▼2］</span>あなたのユニットがアタックした時、あなたの紫ゲージが2以下の場合、対戦相手のユニットからランダムで2体の行動権を消費する。
  // <span class="font_p">［▲3］</span>あなたのユニットがアタックした時、あなたの紫ゲージが3以上の場合、対戦相手の全てのユニットの行動権を消費する。
  checkAttack: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.opponent.field.length > 0,
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if ((owner.purple ?? 0) >= 3) {
      await System.show(stack, '月想の眠り姫', '敵全体の行動権を消費');
      for (const unit of owner.opponent.field)
        Effect.activate(stack, stack.processing, unit, false);
    } else {
      await System.show(stack, '月想の眠り姫', 'ランダムで2体の行動権を消費');
      for (const unit of EffectHelper.random(owner.opponent.field, 2))
        Effect.activate(stack, stack.processing, unit, false);
    }
  },
};
