import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';

// AI-050 千本目の針
// ■千本目の針
// ［▲1］対戦相手のユニットがアタックした時、あなたの紫ゲージが1以上の場合、アタックしているユニットに4000ダメージを与える。それが【呪傷】を持っている場合、代わりにそれを破壊する。あなたの紫ゲージを-1する。
export const effects: CardEffects = {
  checkAttack: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    return (
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      stack.target.owner === opponent &&
      (owner.purple ?? 0) >= 1
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    const target = stack.target;
    if (!(target instanceof Unit)) return;
    const wounded = target.hasKeyword('呪傷');
    await EffectHelper.combine(stack, [
      {
        title: '千本目の針',
        description: 'ユニットを破壊',
        condition: wounded,
        effect: () => Effect.break(stack, self, target),
      },
      {
        title: '千本目の針',
        description: '4000ダメージ',
        condition: !wounded,
        effect: () => Effect.damage(stack, self, target, 4000),
      },
      {
        title: '千本目の針',
        description: '紫ゲージ-1',
        effect: () => Effect.modifyPurple(stack, self, owner, -1),
      },
    ]);
  },
};
