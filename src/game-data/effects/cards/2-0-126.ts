import { EffectHelper } from '@/game-data/effects/engine/helper';
import type { CardEffects, StackWithCard } from '../schema/types';
import { System } from '@/game-data/effects/engine/system';
import { Effect } from '@/game-data/effects/engine/effect';

// 2-0-126 ダークキャット
export const effects: CardEffects = {
  // ■孤高のストレイキャッツ
  // <span class="font_p">［▲1］</span>このユニットがアタックした時、あなたの紫ゲージが1の場合、対戦相手のユニットを1体選ぶ。それの行動権を消費する。あなたの紫ゲージを-1する。
  // <span class="font_p">［▲2］</span>このユニットがアタックした時、あなたの紫ゲージが2以上の場合、対戦相手のユニットを1体選ぶ。それの行動権を消費し、【呪縛】を与える。あなたの紫ゲージを-2する。
  onAttackSelf: async (stack: StackWithCard) => {
    const isUnitSelectable = EffectHelper.isUnitSelectable(
      stack.core,
      'opponents',
      stack.processing.owner
    );
    const purple = stack.processing.owner.purple ?? 0;
    if (isUnitSelectable && purple === 1) {
      await System.show(stack, '孤高のストレイキャッツ', '行動権を消費\n紫ゲージ-1');
      const [target] = await EffectHelper.pickUnit(
        stack,
        stack.processing.owner,
        'opponents',
        '行動権を消費するユニットを選択してください'
      );
      Effect.activate(stack, stack.processing, target, false);
      await Effect.modifyPurple(stack, stack.processing, stack.processing.owner, -1);
      return;
    }

    if (isUnitSelectable && purple >= 2) {
      await System.show(stack, '孤高のストレイキャッツ', '行動権を消費\n呪縛を付与\n紫ゲージ-2');
      const [target] = await EffectHelper.pickUnit(
        stack,
        stack.processing.owner,
        'opponents',
        '行動権を消費し【呪縛】を付与するユニットを選択してください'
      );
      Effect.activate(stack, stack.processing, target, false);
      Effect.keyword(stack, stack.processing, target, '呪縛');
      await Effect.modifyPurple(stack, stack.processing, stack.processing.owner, -2);
      return;
    }
  },
};
