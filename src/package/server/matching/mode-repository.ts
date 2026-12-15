import { config } from '@/config';
import { getSupabaseClient } from '@/package/logging/supabase-client';
import { parseMatchingModeRow } from '@/submodule/suit/matching';
import { createDefaultModes } from './default-modes';
import { hasRuleModifierImplementation } from '@/package/core/rule-modifiers';
import type { MatchingMode, MatchingModeDefinition } from './types';

/** DB を読み直す間隔 */
const DEFAULT_REFRESH_INTERVAL_MS = 30_000;

type ChangeListener = (modes: MatchingModeDefinition[]) => void;

/**
 * マッチングモード定義のリポジトリ
 *
 * DB（matching_modes テーブル）から削除されていないモードを読み込んでキャッシュし、定期的に読み直す。
 * Supabase が未設定ならローカル用の既定モードを使う。
 * 読み込みに失敗したときは直前のキャッシュを使い続ける。
 */
export class MatchingModeRepository {
  /** 削除されていないモード（無効化中のものを含む）。並び順どおり */
  private modes: MatchingModeDefinition[] = [];
  private listeners: ChangeListener[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private lastSerialized = '';

  constructor() {
    if (!getSupabaseClient()) {
      this.modes = createDefaultModes(config.game);
      this.lastSerialized = JSON.stringify(this.modes);
      console.log('[MatchingMode] Supabase 未設定のため既定のモードを使用します');
    }
  }

  /** 定期的な読み込みを開始する（最初の読み込みを待つ） */
  async start(intervalMs = DEFAULT_REFRESH_INTERVAL_MS): Promise<void> {
    if (!getSupabaseClient()) return;
    await this.refresh();
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.refresh().catch(e => console.error('[MatchingMode] Failed to refresh:', e));
    }, intervalMs);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** モードの内容が変わったときに呼ばれる */
  onChange(listener: ChangeListener): void {
    this.listeners.push(listener);
  }

  /** DB から読み直す。内容が変わっていれば onChange を呼ぶ */
  async refresh(): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;

    const { data, error } = await client
      .from('matching_modes')
      .select('*')
      .is('deleted_at', null)
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });

    if (error) {
      console.error('[MatchingMode] Failed to load matching modes:', error);
      return;
    }

    const modes: MatchingModeDefinition[] = [];
    for (const row of data ?? []) {
      const parsed = parseMatchingModeRow(row, config.game);
      if (!parsed.ok) {
        // 壊れた定義のモードは使わない（他のモードには影響させない）
        console.error('[MatchingMode] Invalid matching mode skipped:', parsed.error);
        continue;
      }
      const unimplemented = parsed.value.ruleModifiers.filter(
        modifier => !hasRuleModifierImplementation(modifier.id)
      );
      if (unimplemented.length > 0) {
        console.error(
          '[MatchingMode] Mode %s skipped: rule modifier not implemented: %s',
          parsed.value.id,
          unimplemented.map(modifier => modifier.id).join(', ')
        );
        continue;
      }
      modes.push(parsed.value);
    }

    this.replace(modes);
  }

  /** モード一覧を差し替える（テスト用にも使う） */
  replace(modes: MatchingModeDefinition[]): void {
    const serialized = JSON.stringify(modes);
    if (serialized === this.lastSerialized) return;
    this.modes = modes;
    this.lastSerialized = serialized;
    console.log('[MatchingMode] Loaded modes: %s', modes.map(m => m.id).join(', ') || '(none)');
    for (const listener of this.listeners) listener(this.getAvailable());
  }

  /** マッチングを受け付けているモード（並び順どおり） */
  getAvailable(): MatchingModeDefinition[] {
    return this.modes.filter(mode => mode.enabled);
  }

  /** マッチングを受け付けているモードを ID で取得する */
  getAvailableById(id: MatchingMode): MatchingModeDefinition | undefined {
    return this.modes.find(mode => mode.id === id && mode.enabled);
  }
}
