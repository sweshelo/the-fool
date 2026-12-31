import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-130 三位一体チルドレン
export const effects: CardEffects = {
  // ■三位一体チルドレン
  // あなたのユニットがフィールドに出た時、それの基本BPを+3000する。
  // あなたのユニットがアタックした時、それに【次元干渉／コスト3】を与える。
  // あなたのターン終了時、対戦相手は自分のトリガーゾーンを公開する。あなたはその中からカードを1枚選び、それを破壊する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '三位一体チルドレン', '基本BP+3000');
    Effect.modifyBP(stack, self, stack.target, 3000, { isBaseBP: true });
  },

  checkAttack: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '三位一体チルドレン', '【次元干渉／コスト3】を付与');
    Effect.keyword(stack, self, stack.target, '次元干渉', { cost: 3 });
  },

  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.opponent.trigger.length > 0;
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, '三位一体チルドレン', '相手のトリガーゾーンを公開\n1枚選んで破壊');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.opponent.trigger,
      '破壊するカードを選択してください'
    );
    Effect.break(stack, self, card);
  },
};
