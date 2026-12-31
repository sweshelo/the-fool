import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-079 アルテミス
export const effects: CardEffects = {
  // 【次元干渉／コスト3】
  // （このユニットはコスト3以上のユニットにブロックされない。この能力はこのユニットがフィールドに出た時に付与される）
  // ■浄化の聖弓
  // このユニットがプレイヤーアタックに成功した時、対戦相手の行動済ユニットを1体選ぶ。それを消滅させる。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '次元干渉／コスト3', 'コスト3以上にブロックされない');
    Effect.keyword(stack, self, self, '次元干渉', { cost: 3 });
  },

  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving && !unit.active;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, '浄化の聖弓', '行動済ユニットを消滅');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '消滅させるユニットを選択してください'
    );
    Effect.delete(stack, self, target);
  },
};
