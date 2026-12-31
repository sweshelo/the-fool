import type { Player } from '@/package/core/class/Player';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-034 アルカナシャイニング
export const effects: CardEffects = {
  // ■アルカナシャイニング
  // 対戦相手がジョーカーカードの効果を発動した時、あなたのジョーカーゲージを30%増加させる。
  // JOKER本体の使用可否にはPlayer、発動に反応するカードにはStackが渡される。
  checkJoker: (event: Player | StackWithCard) =>
    'processing' in event && event.source === event.processing.owner.opponent,

  onJoker: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'アルカナシャイニング', 'ジョーカーゲージ+30%');
    Effect.modifyJokerGauge(stack, self, owner, 30);
  },
};
