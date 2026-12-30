import { reinforcementSupporter } from './shared/supporter';

// 1-1-009 ストライクナース
// ■援軍／天使
// このユニットがフィールドに出た時、【天使】ユニットのカードを1枚ランダムで手札に加える。
// ■サポーター／天使
// あなたの【天使】ユニットのBPを+1000する。
export const effects = reinforcementSupporter('天使');
