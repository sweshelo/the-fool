import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-230 闇夜の襲撃者
export const effects: CardEffects = {
  // ■闇夜の襲撃者
  // <span class="font_p">［▲3］</span>あなたの紫属性のユニットがアタックした時、あなたの紫ゲージが3以上の場合、戦闘終了時までそれに「ブロックされない」効果を与える。あなたはカードを1枚引く。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      stack.target instanceof Unit &&
      stack.target.catalog.color === Color.PURPLE &&
      (owner.purple ?? 0) >= 3
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, '闇夜の襲撃者', 'ブロックされない\nカードを1枚引く');
    Effect.keyword(stack, self, stack.target, '次元干渉', {
      cost: 0,
      event: '_postBattle',
      count: 1,
    });
    EffectTemplate.draw(owner, stack.core);
  },
};
