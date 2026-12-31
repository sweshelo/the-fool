import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-126 リンドブルム
export const effects: CardEffects = {
  // 【スピードムーブ】
  // ■翼の無い流星
  // このユニットがフィールドに出た時、対戦相手のトリガーゾーンにカードがない場合、対戦相手のユニットを1体選ぶ。それに10000ダメージを与える。
  // あなたの【ドラゴン】ユニットがアタックした時、対戦相手のユニットを1体選ぶ。それに3000ダメージを与える。
  // このユニット以外のあなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それに【オーバーヒート】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await EffectHelper.combine(stack, [
      {
        title: 'スピードムーブ',
        description: '行動制限の影響を受けない',
        effect: () => Effect.speedMove(stack, self),
      },
      {
        title: '翼の無い流星',
        description: '相手ユニットに10000ダメージ',
        condition:
          owner.opponent.trigger.length === 0 &&
          EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            owner,
            'opponents',
            'ダメージを与えるユニットを選択してください'
          );
          Effect.damage(stack, self, target, 10000);
        },
      },
    ]);
  },

  onAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.source !== owner ||
      !(stack.target instanceof Unit) ||
      !stack.target.catalog.species?.includes('ドラゴン') ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    )
      return;

    await System.show(stack, '翼の無い流星', '相手ユニットに3000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 3000);
  },

  onDrive: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.source !== owner ||
      stack.target === self ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    )
      return;

    await System.show(stack, '翼の無い流星', '相手ユニットに【オーバーヒート】を付与');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'オーバーヒートを与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, 'オーバーヒート');
  },
};
