import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-129 人海戦術
export const effects: CardEffects = {
  // ■人海戦術
  // 対戦相手のユニットがフィールドに出た時、あなたのユニットを2体選び破壊する。そうした場合、フィールドに出たユニットを破壊する。あなたはカードを1枚引く。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source.id === owner.opponent.id &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', owner, 2)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const { processing, target } = stack;
    if (!(target instanceof Unit)) return;

    await System.show(stack, '人海戦術', '味方2体を破壊\n登場したユニットを破壊\nカードを1枚引く');
    const allies = await EffectHelper.pickUnit(
      stack,
      processing.owner,
      unit => unit.owner === processing.owner && !unit.leaving,
      '破壊する味方ユニットを2体選択してください',
      2
    );
    for (const ally of allies) Effect.break(stack, processing, ally);
    if (allies.length !== 2 || !allies.every(unit => unit.leaving?.destination === 'trash')) return;

    Effect.break(stack, processing, target);
    EffectTemplate.draw(processing.owner, stack.core);
  },
};
