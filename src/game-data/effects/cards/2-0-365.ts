import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■魔狼角のブレスレット
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのターン終了時、あなたのCPを-1する。そうした場合、あなたの紫ゲージを+1する。
  checkTurnEnd: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return stack.source.id === owner.id && owner.cp.current >= 1;
  },

  onTurnEnd: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    await System.show(stack, '魔狼角のブレスレット', 'CP-1\n紫ゲージ+1');
    Effect.modifyCP(stack, self, self.owner, -1);
    await Effect.modifyPurple(stack, self, self.owner, 1);
  },

  // ［▲2］あなたのターン開始時、あなたの紫ゲージが2以上の場合、あなたの紫ゲージを-2する。そうした場合、あなたのCPを+1する。
  checkTurnStart: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return stack.source.id === owner.id && (owner.purple ?? 0) >= 2;
  },

  onTurnStart: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    await System.show(stack, '魔狼角のブレスレット', '紫ゲージ-2\nCP+1');
    await Effect.modifyPurple(stack, self, self.owner, -2);
    Effect.modifyCP(stack, self, self.owner, 1);
  },
};
