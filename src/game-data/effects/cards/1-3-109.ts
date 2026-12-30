import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onBlockSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '豊穣の演武', 'BP+1000\nトリガーカードを1枚捨てる');
    Effect.modifyBP(stack, self, self, 1000, { event: 'turnEnd', count: 1 });
    const [card] = EffectHelper.random(owner.hand.filter(card => card.catalog.type === 'trigger'));
    if (!card) return;
    Effect.break(stack, self, card);
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '豊穣の演武', '行動権を消費');
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '行動権を消費するユニットを選択してください',
      2
    );
    for (const target of targets) Effect.activate(stack, self, target, false);
  },
};
