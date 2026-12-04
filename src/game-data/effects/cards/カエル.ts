import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// カエル カエル
export const effects: CardEffects = {
  // ■メタモルフォシス解除
  // このユニットがプレイヤーアタックに成功した時、あなたのフィールドにユニットが4体以下の場合、あなたの捨札にあるユニットからランダムで1体【特殊召喚】する。そうした場合、このユニットを破壊する。
  onPlayerAttackSelf: async (stack: StackWithCard<Unit>): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    const candidates = owner.trash.filter(
      (card): card is Unit => card instanceof Unit && card.catalog.type === 'unit'
    );
    if (owner.field.length > 4 || candidates.length === 0) return;

    await System.show(stack, 'メタモルフォシス解除', '捨札から【特殊召喚】\n自身を破壊');
    const [target] = EffectHelper.random(candidates);
    if (!target) return;
    const summoned = await Effect.summon(stack, self, target);
    if (summoned) Effect.break(stack, self, self);
  },
};
