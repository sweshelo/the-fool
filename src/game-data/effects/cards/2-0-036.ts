import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-036 狂鬼イフリート
export const effects: CardEffects = {
  // ■歌舞伎閻舞
  // このユニットがフィールドに出た時、あなたの紫ゲージを+1する。対戦相手のフィールドにレベル2以上のユニットがいる場合、あなたの紫ゲージを追加で+1する。
  // ■カウンター・クロック
  // あなたがプレイヤーアタックを受けるたび、ユニットを1体選ぶ。それのレベルを+1する。
  // ■大見得斬り
  // このユニットのレベルが上がった時、あなたの紫ゲージを+1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await EffectHelper.combine(stack, [
      {
        title: '歌舞伎閻舞',
        description: '紫ゲージ+1',
        effect: () => Effect.modifyPurple(stack, self, owner, 1),
      },
      {
        title: '歌舞伎閻舞',
        description: '追加で紫ゲージ+1',
        condition: owner.opponent.field.some(unit => unit.lv >= 2),
        effect: () => Effect.modifyPurple(stack, self, owner, 1),
      },
    ]);
  },

  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.target !== owner) return;
    if (!EffectHelper.isUnitSelectable(stack.core, 'all', owner)) return;
    await System.show(stack, 'カウンター・クロック', 'レベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'all',
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },

  onClockupSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '大見得斬り', '紫ゲージ+1');
    await Effect.modifyPurple(stack, self, self.owner, 1);
  },
};
