import { effects as LittleMixture } from './little-mixture';
import { effects as TwinGoblet } from './twin-goblet';
import { effects as EvenScale } from './even-scale';

export const JokerName = {
  LittleMixture: 'リトル・ミクスチャー',
  TwinGoblet: 'ツイン・ゴブレット',
  EvenScale: 'イーブン・スケール',
};

export const Temperance = {
  [JokerName.LittleMixture]: LittleMixture,
  [JokerName.TwinGoblet]: TwinGoblet,
  [JokerName.EvenScale]: EvenScale,
};
