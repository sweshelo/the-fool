import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '貫通＆スピードムーブ', '【貫通】を得る\n行動制限の影響を受けない');
    Effect.keyword(stack, self, self, '貫通');
    Effect.speedMove(stack, self);
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', self.owner)) return;

    await System.show(stack, '滅星紅蓮斬り', '5000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      self.owner,
      'opponents',
      '5000ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 5000);
  },

  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (self.owner.life.current > 3) return;
    await System.show(stack, '失われた記憶', '追加で1ライフダメージ');
    Effect.modifyLife(stack, self, self.owner.opponent, -1);
  },
};
