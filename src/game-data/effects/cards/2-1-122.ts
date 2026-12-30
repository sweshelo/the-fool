import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // 【スピードムーブ】
  onDriveSelf: async (stack: StackWithCard<Unit>): Promise<void> => {
    await System.show(stack, 'スピードムーブ', '行動制限の影響を受けない');
    Effect.speedMove(stack, stack.processing);
  },

  // ■ポイズンファング
  // ［▲1］このユニットがアタックした時、あなたの紫ゲージが1以上の場合、対戦相手のコスト3以下のユニットを1体選ぶ。それにターン終了時まで【防御禁止】を与える。あなたの紫ゲージを-1する。
  onAttackSelf: async (stack: StackWithCard<Unit>): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner.id === owner.opponent.id && unit.catalog.cost <= 3;
    if ((owner.purple ?? 0) < 1 || !EffectHelper.isUnitSelectable(stack.core, filter, owner))
      return;

    await System.show(stack, 'ポイズンファング', '【防御禁止】を与える\n紫ゲージ-1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【防御禁止】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '防御禁止', { event: 'turnEnd', count: 1 });
    await Effect.modifyPurple(stack, self, owner, -1);
  },
};
