import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-019 針の巻き戻し
// ■針の巻き戻し
// レベル2以上のユニットがアタックした時、それのレベルを-2する。対戦相手のジョーカーゲージを-[低下させたレベル×10]%する。
export const effects: CardEffects = {
  checkAttack: (stack: StackWithCard) => {
    return (
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      stack.target.lv >= 2
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    const target = stack.target;
    if (!(target instanceof Unit)) return;
    await System.show(
      stack,
      '針の巻き戻し',
      'レベル-2\n相手のジョーカーゲージ-[低下したレベル×10]%'
    );
    const before = target.lv;
    Effect.clock(stack, self, target, -2);
    Effect.modifyJokerGauge(stack, self, opponent, (target.lv - before) * 10);
  },
};
