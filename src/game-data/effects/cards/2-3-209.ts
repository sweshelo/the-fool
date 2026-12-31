import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-209 狂魔アエーシュマ
export const effects: CardEffects = {
  // ■選略・絶望と狂乱の紳士
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：対戦相手のユニットを1体選ぶ。それの行動権を消費し、【呪縛】を与える。
  // ②：あなたのCPを-1する。そうした場合、対戦相手のユニットを1体選ぶ。それを消滅させる。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;

    const choice = await EffectHelper.choice(stack, owner, '選略・絶望と狂乱の紳士', [
      { id: '1', description: '相手ユニットの行動権を消費\n【呪縛】を付与' },
      { id: '2', description: 'CP-1\n相手ユニットを消滅', condition: owner.cp.current >= 1 },
    ]);
    switch (choice) {
      case '1': {
        await System.show(
          stack,
          '選略・絶望と狂乱の紳士',
          '相手ユニットの行動権を消費\n【呪縛】を付与'
        );
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          '行動権を消費するユニットを選択してください'
        );
        Effect.activate(stack, self, target, false);
        Effect.keyword(stack, self, target, '呪縛');
        break;
      }
      case '2': {
        await System.show(stack, '選略・絶望と狂乱の紳士', 'CP-1\n相手ユニットを消滅');
        Effect.modifyCP(stack, self, owner, -1);
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          '消滅させるユニットを選択してください'
        );
        Effect.delete(stack, self, target);
        break;
      }
    }
  },
};
