import type { Card, Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const isCandidate = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.color === Color.PURPLE && card.catalog.cost <= 5;

// PR-185 ビフォーアフター
export const effects: CardEffects = {
  // ■ビフォーアフター
  // <span class="font_p">［▲3］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが3以上で、あなたのフィールドのユニットが4体以下の場合、あなたのユニットを1体選ぶ。それをデッキに戻し、あなたのデッキから進化ユニット以外のコスト5以下の紫属性ユニットをランダムで1体【特殊召喚】する。あなたはカードを1枚引く。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      (owner.purple ?? 0) >= 3 &&
      owner.field.length <= 4 &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      'ビフォーアフター',
      '味方1体をデッキに戻す\nコスト5以下の紫属性ユニットを【特殊召喚】\nカードを1枚引く'
    );
    const [own] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      'デッキに戻すユニットを選択してください'
    );

    if (own.isCopy || own.catalog.species?.includes('ウィルス')) {
      Effect.bounce(stack, self, own, 'deck');
    } else {
      // 戻したカードも直後の特殊召喚とドローの対象になる。
      Effect.move(stack, self, own, 'deck');
      stack.core.fieldEffectUnmount(own, stack);
    }

    const [target] = EffectHelper.random(owner.deck.filter(isCandidate));
    if (target) await Effect.summon(stack, self, target);
    EffectTemplate.draw(owner, stack.core);
  },
};
