import type { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { Color } from '@/submodule/suit/constant/color';

export const effects: CardEffects = {
  async onBlockSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    await System.show(stack, 'ブロック・クロック', 'レベル+1');
    Effect.clock(stack, self, self, 1);
  },
  async onClockupSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ハッピーサマータイム', '緑属性のインターセプトを1枚引く');
    EffectTemplate.reinforcements(stack, owner, { color: Color.GREEN, type: ['intercept'] });
  },
};
