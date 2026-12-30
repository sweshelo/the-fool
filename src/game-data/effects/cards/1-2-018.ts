import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-018 獣忍狼牙
export const effects: CardEffects = {
  // 【次元干渉／コスト3】
  // （このユニットはコスト3以上のユニットにブロックされない。この能力はこのユニットがフィールドに出た時に付与される）
  // ■狼牙忍法・カゲフミ
  // このユニットがプレイヤーアタックに成功した時、対戦相手のユニットを1体選ぶ。それの行動権を消費する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '次元干渉／コスト3', 'コスト3以上にブロックされない');
    Effect.keyword(stack, self, self, '次元干渉', { cost: 3 });
  },

  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '狼牙忍法・カゲフミ', '敵1体の行動権を消費');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, self, target, false);
  },
};
