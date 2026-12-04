import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■セクシーシンデレラ
  // 対戦相手のコスト4以上のユニットがフィールドに出た時、あなたは1ライフダメージを受ける。あなたはカードを3枚引く。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  checkDrive: (stack: StackWithCard): boolean =>
    stack.target instanceof Unit &&
    stack.target.owner.id === stack.processing.owner.opponent.id &&
    stack.target.catalog.cost >= 4,

  onDrive: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'セクシーシンデレラ', '1ライフダメージ\nカードを3枚引く');
    // 自身の効果によるダメージのため、ジョーカーゲージは増加しない
    Effect.modifyLife(stack, self, owner, -1);
    EffectHelper.repeat(3, () => EffectTemplate.draw(owner, stack.core));
  },
};
