import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-039 ホークアイ・ショット
export const effects: CardEffects = {
  // ■ホークアイ・ショット
  // あなたのユニットがアタックした時、対戦相手のユニットを1体選ぶ。それにターン終了時まで【強制防御】（可能ならばブロックしなければならない）を与える。あなたはカードを1枚引く。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ホークアイ・ショット', '【強制防御】を与える\nカードを1枚引く');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '強制防御を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '強制防御', { event: 'turnEnd', count: 1 });
    EffectTemplate.draw(owner, stack.core);
  },
};
