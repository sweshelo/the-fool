import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-326 スライムさん
export const effects: CardEffects = {
  // ■分裂
  // このユニットが戦闘によって破壊された時、あなたのフィールドのユニットが4体以下の場合、あなたのデッキから進化ユニット以外の【珍獣】ユニットをランダムで1体【特殊召喚】する。
  // ■パープルチャージ
  // このユニットが効果によって破壊された時、あなたの紫ゲージを+2する。
  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    if (stack.option?.type !== 'break') return;
    switch (stack.option.cause) {
      case 'battle': {
        if (owner.field.length > 4) return;
        const [target] = EffectHelper.random(
          owner.deck.filter(
            (card): card is Unit =>
              EffectHelper.isUnit(card, true) && card.catalog.species?.includes('珍獣') === true
          )
        );
        if (!target) return;
        await System.show(stack, '分裂', 'デッキから【珍獣】を【特殊召喚】');
        await Effect.summon(stack, self, target);
        break;
      }
      default:
        if (!EffectHelper.isBreakByEffect(stack)) return;
        await System.show(stack, 'パープルチャージ', '紫ゲージ+2');
        await Effect.modifyPurple(stack, self, owner, 2);
    }
  },
};
