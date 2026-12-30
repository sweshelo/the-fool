import { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '魔女達のプレリュード', '【魔導士】を1枚引く');
    EffectTemplate.reinforcements(stack, owner, { species: '魔導士' });
  },
  async onDrive(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const unit = stack.target;
    if (
      !(unit instanceof Unit) ||
      unit === self ||
      unit.owner !== owner ||
      !unit.catalog.species?.includes('魔導士')
    )
      return;
    await System.show(stack, '魔女達のプレリュード', 'レベル+1');
    Effect.clock(stack, self, self, 1);
  },
  async onClockupSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (self.lv !== 3 || !owner.opponent.field.length) return;
    const count = owner.field.filter(unit => unit.catalog.species?.includes('魔導士')).length;
    await System.show(stack, '魔導の極意', '敵全体に[【魔導士】×1500]ダメージ');
    for (const unit of owner.opponent.field) Effect.damage(stack, self, unit, count * 1500);
  },
};
