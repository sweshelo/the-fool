import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { selectable, pickUpTo } from '../engine/festival';

// AI-016 時織りのクロッカ
// ■選略・長針と短針
// このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
// ①：対戦相手のユニットを1体選ぶ。それの行動権を消費する。
// ②：対戦相手の行動済ユニットを1体選ぶ。それの行動権を回復する。そうした場合、あなたの行動済ユニットを2体まで選ぶ。それらの行動権を回復する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (!selectable(stack, 'opponents')) return;
    const enemy = (unit: Unit) => unit.owner === opponent && !unit.active;
    await System.show(stack, '選略・長針と短針', '行動権の消費または回復');
    const choice = await EffectHelper.choice(stack, owner, '長針と短針', [
      { id: 'consume', description: '相手の行動権を消費' },
      {
        id: 'restore',
        description: '相手1体と味方2体までの行動権を回復',
        condition: selectable(stack, enemy),
      },
    ]);
    if (choice === 'consume') {
      const [unit] = await EffectHelper.pickUnit(stack, owner, 'opponents', '行動権を消費');
      Effect.activate(stack, self, unit, false);
    } else if (choice === 'restore') {
      const [unit] = await EffectHelper.pickUnit(stack, owner, enemy, '相手の行動権を回復');
      Effect.activate(stack, self, unit, true);
      for (const ally of await pickUpTo(
        stack,
        u => u.owner === owner && !u.active,
        '味方の行動権を回復',
        2
      ))
        Effect.activate(stack, self, ally, true);
    }
  },
};
