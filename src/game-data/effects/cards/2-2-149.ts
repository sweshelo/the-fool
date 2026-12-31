import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-149 ルナティックドーン
export const effects: CardEffects = {
  // ■ルナティックドーン
  // <span class="font_p">［▲5］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが5以上の場合、あなたのユニットを全て消滅させ、あなたの手札とトリガーゾーンにあるカードを全て破壊する。そうした場合、あなたのCPを+3し、手札が5枚になるまでカードを引く。あなたの紫ゲージを-5する。
  checkDrive: stack =>
    stack.source === stack.processing.owner && (stack.processing.owner.purple ?? 0) >= 5,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      'ルナティックドーン',
      '味方全体を消滅\n手札とトリガーゾーンのカードを全て破壊\nCP+3\n手札が5枚になるまでカードを引く\n紫ゲージ-5'
    );
    for (const unit of owner.field) Effect.delete(stack, stack.processing, unit);
    for (const card of [...owner.hand, ...owner.trigger])
      Effect.break(stack, stack.processing, card);
    Effect.modifyCP(stack, stack.processing, owner, 3);
    EffectHelper.repeat(5 - owner.hand.length, () => EffectTemplate.draw(owner, stack.core));
    await Effect.modifyPurple(stack, stack.processing, owner, -5);
  },
};
