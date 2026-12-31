import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-140 閃光妖術
export const effects: CardEffects = {
  // ■選略・閃光妖術
  // あなたのターン終了時、以下の効果から1つを選び発動する。
  // ①：あなたのユニットと対戦相手のユニットをそれぞれ1体ずつ選ぶ。それらを消滅させる。
  // ②：対戦相手のユニットを2体まで選ぶ。それらに【呪縛】を与える。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && EffectHelper.isUnitSelectable(stack.core, 'opponents', owner);
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const choice = await EffectHelper.choice(stack, owner, '選略・閃光妖術', [
      {
        id: '1',
        description: 'お互いのユニットを1体ずつ消滅',
        condition: EffectHelper.isUnitSelectable(stack.core, 'owns', owner),
      },
      { id: '2', description: '相手ユニット2体までに【呪縛】を付与' },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・閃光妖術', 'お互いのユニットを1体ずつ消滅');
        const [own] = await EffectHelper.pickUnit(
          stack,
          owner,
          'owns',
          '消滅させる自ユニットを選択してください'
        );
        const [opponent] = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          '消滅させる相手ユニットを選択してください'
        );
        Effect.delete(stack, self, own);
        Effect.delete(stack, self, opponent);
        break;
      }
      case '2': {
        await System.show(stack, '選略・閃光妖術', '相手ユニット2体までに【呪縛】を付与');
        const targets = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          '【呪縛】を与えるユニットを選択してください',
          2
        );
        for (const target of targets) Effect.keyword(stack, self, target, '呪縛');
        break;
      }
    }
  },
};
