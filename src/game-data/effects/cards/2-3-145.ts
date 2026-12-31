import type { Player } from '@/package/core/class/Player';
import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const getClownFilter = (owner: Player) => (unit: Unit) =>
  unit.owner.id === owner.id && unit.catalog.species?.includes('道化師') === true;

export const effects: CardEffects = {
  // ■幻影サーカス団
  // あなたのユニットがプレイヤーアタックに成功した時、あなたのフィールドの【道化師】ユニットを1体選ぶ。それをあなたのフィールドに【複製】する。
  checkPlayerAttack: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    // 自分のユニットが相手プレイヤーにアタック成功した時のみ
    return (
      stack.target?.id === owner.opponent.id &&
      EffectHelper.isUnitSelectable(stack.core, getClownFilter(owner), owner)
    );
  },

  onPlayerAttack: async (stack: StackWithCard): Promise<void> => {
    const owner = stack.processing.owner;

    await System.show(stack, '幻影サーカス団', '【道化師】を【複製】');

    // 道化師ユニットを1体選ぶ
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      getClownFilter(owner),
      '【複製】する【道化師】ユニットを選択してください'
    );

    // 複製する
    await Effect.clone(stack, stack.processing, target, owner);
  },
};
