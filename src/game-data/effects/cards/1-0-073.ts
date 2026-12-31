import { Unit } from '@/package/core/class/card';
import { EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-073 王の陣中見舞い
export const effects: CardEffects = {
  // ■王の陣中見舞い
  // あなたのユニットが戦闘に勝利した時、あなたはカードを2枚引く。
  checkWin: stack => stack.target instanceof Unit && stack.target.owner === stack.processing.owner,
  onWin: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '王の陣中見舞い', 'カードを2枚引く');
    EffectHelper.repeat(2, () => EffectTemplate.draw(owner, stack.core));
  },
};
