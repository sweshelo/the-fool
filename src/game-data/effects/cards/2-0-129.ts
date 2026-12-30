import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-129 マルバス
export const effects: CardEffects = {
  // 【不屈】
  // ■猛き衝動
  // <span class="font_p">［▲2］</span>このユニットがアタックした時、あなたの紫ゲージが2以上の場合、ターン終了時までこのユニットのBPを+2000し、【貫通】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '不屈', '【不屈】を得る');
    Effect.keyword(stack, self, self, '不屈');
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if ((owner.purple ?? 0) < 2) return;
    await System.show(stack, '猛き衝動', 'BP+2000\n【貫通】を得る');
    Effect.modifyBP(stack, self, self, 2000, { event: 'turnEnd', count: 1 });
    Effect.keyword(stack, self, self, '貫通', { event: 'turnEnd', count: 1 });
  },
};
