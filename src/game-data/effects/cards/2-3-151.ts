import type { Player } from '@/package/core/class/Player';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canCopy = (owner: Player) => (unit: Unit) =>
  !unit.leaving && unit.owner === owner.opponent && unit.catalog.cost <= 2;

// 2-3-151 大盗賊の極意
export const effects: CardEffects = {
  // ■大盗賊の極意
  // あなたの【盗賊】ユニットがプレイヤーアタックに成功した時、対戦相手のコスト2以下のユニットを1体選ぶ。それを破壊し、あなたのフィールドに【複製】する。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target === owner.opponent &&
      stack.source instanceof Unit &&
      stack.source.catalog.species?.includes('盗賊') === true &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      EffectHelper.isUnitSelectable(stack.core, canCopy(owner), owner)
    );
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '大盗賊の極意', 'コスト2以下の相手ユニットを破壊して複製');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      canCopy(owner),
      '複製するユニットを選択してください'
    );
    Effect.break(stack, self, target);
    if (target.leaving?.destination === 'trash') await Effect.clone(stack, self, target, owner);
  },
};
