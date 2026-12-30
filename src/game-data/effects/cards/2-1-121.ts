import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // 【スピードムーブ】
  onDriveSelf: async (stack: StackWithCard<Unit>): Promise<void> => {
    await System.show(stack, 'スピードムーブ', '行動制限の影響を受けない');
    Effect.speedMove(stack, stack.processing);
  },

  // ■ふぇりあに続くにゃん！
  // ［▲2］このユニットがアタックした時、あなたの紫ゲージが2以上の場合、このユニット以外のあなたのユニットを1体選ぶ。それに【スピードムーブ】を与える。あなたの紫ゲージを-2する。
  onAttackSelf: async (stack: StackWithCard<Unit>): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner.id === owner.id && unit.id !== self.id;
    if ((owner.purple ?? 0) < 2 || !EffectHelper.isUnitSelectable(stack.core, filter, owner))
      return;

    await System.show(stack, 'ふぇりあに続くにゃん！', '【スピードムーブ】を与える\n紫ゲージ-2');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【スピードムーブ】を与えるユニットを選択してください'
    );
    Effect.speedMove(stack, target);
    await Effect.modifyPurple(stack, self, owner, -2);
  },
};
