import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-016 時織りのクロッカ
// ■選略・長針と短針
// このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
// ①：対戦相手のユニットを1体選ぶ。それの行動権を消費する。
// ②：対戦相手の行動済ユニットを1体選ぶ。それの行動権を回復する。そうした場合、あなたの行動済ユニットを2体まで選ぶ。それらの行動権を回復する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const enemy = (unit: Unit) => unit.owner === owner.opponent && !unit.active;
    const consume = '敵ユニットの行動権を消費';
    const restore = '敵ユニットの行動権を回復\n味方2体までの行動権を回復';
    const choice = await EffectHelper.choice(stack, owner, '発動する効果を選んでください。', [
      {
        id: '1',
        description: consume,
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
      },
      {
        id: '2',
        description: restore,
        condition: EffectHelper.isUnitSelectable(stack.core, enemy, owner),
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・長針と短針', consume);
        const [unit] = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          '行動権を消費するユニットを選んでください。'
        );
        Effect.activate(stack, self, unit, false);
        break;
      }
      case '2': {
        await System.show(stack, '選略・長針と短針', restore);
        const [unit] = await EffectHelper.pickUnit(
          stack,
          owner,
          enemy,
          '行動権を回復する相手のユニットを選んでください。'
        );
        Effect.activate(stack, self, unit, true);
        const ally = (unit: Unit) => unit.owner === owner && !unit.active && !unit.leaving;
        if (!EffectHelper.isUnitSelectable(stack.core, ally, owner)) return;
        const allies = await EffectHelper.pickUnit(
          stack,
          owner,
          ally,
          '行動権を回復するあなたのユニットを選んでください。',
          2
        );
        allies.forEach(target => Effect.activate(stack, self, target, true));
        break;
      }
    }
  },
};
