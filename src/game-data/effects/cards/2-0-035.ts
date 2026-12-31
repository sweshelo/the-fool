import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-035 レッサーデーモン
export const effects: CardEffects = {
  // ■反骨精神の極
  // <span class="font_p">［▲3］</span>このユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、このユニットに【スピードムーブ】を与える。
  // ■選略・実力行使
  // <span class="font_p">［▲1］</span>このユニットがアタックした時、あなたの紫ゲージが1以上の場合、以下の効果から1つを選び発動する。
  // ①：対戦相手のユニットを1体選び、6000ダメージを与える。紫ゲージを-1する。
  // ②：対戦相手の全てのユニットに2000ダメージを与える。紫ゲージを-1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if ((owner.purple ?? 0) < 3) return;

    await System.show(stack, '反骨精神の極', '【スピードムーブ】を得る');
    Effect.speedMove(stack, self);
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if ((owner.purple ?? 0) < 1 || !owner.opponent.field.some(unit => !unit.leaving)) return;

    const choice = await EffectHelper.choice(stack, owner, '選略・実力行使', [
      {
        id: '1',
        description: '相手ユニットに6000ダメージ\n紫ゲージ-1',
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
      },
      { id: '2', description: '相手全体に2000ダメージ\n紫ゲージ-1' },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・実力行使', '相手ユニットに6000ダメージ\n紫ゲージ-1');
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          'ダメージを与えるユニットを選択してください'
        );
        Effect.damage(stack, self, target, 6000);
        await Effect.modifyPurple(stack, self, owner, -1);
        break;
      }
      case '2': {
        await System.show(stack, '選略・実力行使', '相手全体に2000ダメージ\n紫ゲージ-1');
        for (const target of owner.opponent.field) Effect.damage(stack, self, target, 2000);
        await Effect.modifyPurple(stack, self, owner, -1);
        break;
      }
    }
  },
};
