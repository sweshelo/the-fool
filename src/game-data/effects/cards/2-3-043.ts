import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-043 デス・ハンズ
export const effects: CardEffects = {
  // ■デス・ハンズ
  // あなたがプレイヤーアタックを受けた時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】プレイヤーアタックしたユニットを破壊する。
  // 【レベル2～3】対戦相手のユニットを1体選ぶ。それを破壊する。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner &&
    (stack.processing.lv === 1
      ? stack.source instanceof Unit && EffectHelper.presence(stack, stack.source) === 'present'
      : EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner)),
  onPlayerAttack: async (stack: StackWithCard) => {
    switch (stack.processing.lv) {
      case 1: {
        if (!(stack.source instanceof Unit)) return;
        await System.show(stack, 'デス・ハンズ', 'アタックしたユニットを破壊');
        Effect.break(stack, stack.processing, stack.source);
        break;
      }
      case 2:
      case 3: {
        await System.show(stack, 'デス・ハンズ', 'ユニットを破壊');
        const [target] = await EffectHelper.pickUnit(
          stack,
          stack.processing.owner,
          'opponents',
          '破壊するユニットを選択してください'
        );
        Effect.break(stack, stack.processing, target);
        break;
      }
    }
  },
};
