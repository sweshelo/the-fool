import type { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-327 美化委員ユナ
export const effects: CardEffects = {
  // ■清掃強化月間
  // <span class="font_p">［▲2］</span>あなたのターン終了時、あなたの紫ゲージが2以上の場合、あなたの全ての紫属性ユニットの基本BPを+2000する。あなたの紫ゲージを-2する。
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner || (owner.purple ?? 0) < 2) return;
    await System.show(stack, '清掃強化月間', '味方の紫属性ユニットの基本BP+2000\n紫ゲージ-2');
    for (const unit of owner.field.filter(unit => unit.catalog.color === Color.PURPLE))
      Effect.modifyBP(stack, self, unit, 2000, { isBaseBP: true });
    await Effect.modifyPurple(stack, self, owner, -2);
  },
};
