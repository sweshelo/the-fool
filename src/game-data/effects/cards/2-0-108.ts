import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(owner.trash.filter(card => card.catalog.type === 'trigger'));
    if (!card) return;
    await System.show(stack, '微睡みへの誘い', '捨札からトリガーカードを1枚回収');
    Effect.move(stack, self, card, 'hand');
  },
  async onPlayerAttackSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '夢幻剣舞', '【呪縛】を付与');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【呪縛】を付与するユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '呪縛');
  },
};
