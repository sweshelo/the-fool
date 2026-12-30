import { Intercept, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-197 冥界破
export const effects: CardEffects = {
  // ■冥界破
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのユニットがフィールドに出た時、それの基本BPを+2000する。
  // このインターセプトカードを5回使用した時、対戦相手の全てのユニットの基本BPを-3000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    const target = stack.target;
    await EffectHelper.combine(stack, [
      {
        title: '冥界破',
        description: '基本BP+2000',
        effect: () => Effect.modifyBP(stack, stack.processing, target, 2000, { isBaseBP: true }),
      },
      {
        title: '冥界破',
        description: '敵全体の基本BP-3000',
        condition: stack.processing instanceof Intercept && stack.processing.remain === 0,
        effect: () => {
          for (const unit of owner.opponent.field)
            Effect.modifyBP(stack, stack.processing, unit, -3000, { isBaseBP: true });
        },
      },
    ]);
  },
};
