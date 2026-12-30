import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  isBootable: (core, self) =>
    EffectHelper.isUnitSelectable(core, 'owns', self.owner) &&
    EffectHelper.isUnitSelectable(core, 'opponents', self.owner),
  async onBootSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '起動・レシプロペンタクル', 'お互いのユニット1体ずつのBP+2000');
    const [ally] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      'BPを上げる味方を選択してください'
    );
    const [enemy] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'BPを上げる敵を選択してください'
    );
    for (const target of [ally, enemy])
      Effect.modifyBP(stack, self, target, 2000, { event: 'turnEnd', count: 1 });
  },
  async onDriveSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(
      stack,
      '凍命のグレイシャ',
      '【進化禁止】【撤退禁止】とデスカウンター[1]を付与'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '効果を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '進化禁止');
    Effect.keyword(stack, self, target, '撤退禁止');
    Effect.death(stack, self, target, 1);
  },
};
