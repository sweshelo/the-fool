import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-003 風魔小太郎
export const effects: CardEffects = {
  // ■忍法・風魔手裏剣
  // あなたの【忍者】ユニットがプレイヤーアタックに成功した時、対戦相手のユニットを1体選ぶ。それに［あなたのフィールドの【忍者】ユニット×1000］ダメージを与える。
  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      !(stack.source instanceof Unit) ||
      stack.source.owner !== owner ||
      !stack.source.catalog.species?.includes('忍者')
    )
      return;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '忍法・風魔手裏剣', '[【忍者】×1000]ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(
      stack,
      self,
      target,
      owner.field.filter(unit => unit.catalog.species?.includes('忍者')).length * 1000
    );
  },
};
