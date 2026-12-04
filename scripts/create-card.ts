#!/usr/bin/env bun
/**
 * カード効果ファイルの雛形を作成するスクリプト
 *
 * 使用方法:
 *   bun run create-card <カードID または カード名> [...]
 *
 * 例:
 *   bun run create-card 1-0-001
 *   bun run create-card ブラッドハウンド
 *
 * - IDまたはカード名が完全一致するカードを優先して照会する
 * - 完全一致がない場合は部分一致で照会し、一意に定まればそのカードで続行する
 * - 候補が複数ある場合は「候補が複数あります」と警告して一覧を表示し、ファイルは作成しない
 * - src/game-data/effects/cards/<ID>.ts を作成し、効果テキストをコメントとして書き出す
 * - 既にファイルが存在する場合は上書きしない
 */

import { existsSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

interface CatalogCard {
  id: string;
  name: string;
  ability: string;
}

const rootDir = join(import.meta.dir, '..');
const catalogPath = join(rootDir, 'src/submodule/suit/catalog/catalog.json');
const cardsDir = join(rootDir, 'src/game-data/effects/cards');

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCatalogCard(value: unknown): value is CatalogCard {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.ability === 'string'
  );
}

function loadCatalog(): CatalogCard[] {
  const parsed: unknown = JSON.parse(readFileSync(catalogPath, 'utf-8'));
  if (!Array.isArray(parsed)) {
    throw new Error(`catalog.json の形式が不正です: ${catalogPath}`);
  }
  return parsed.filter(isCatalogCard);
}

function findCards(catalog: CatalogCard[], query: string): CatalogCard[] {
  const exact = catalog.filter(card => card.id === query || card.name === query);
  if (exact.length > 0) return exact;
  return catalog.filter(card => card.name.includes(query) || card.id.includes(query));
}

function buildSource(card: CatalogCard): string {
  const comments = card.ability
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => `  // ${line}`)
    .join('\n');

  return `import type { CardEffects } from '../schema/types';

// ${card.id} ${card.name}
export const effects: CardEffects = {
${comments || '  // 効果テキストなし'}
};
`;
}

function createCardFile(card: CatalogCard): boolean {
  const filePath = join(cardsDir, `${card.id}.ts`);
  if (existsSync(filePath)) {
    console.error(`スキップ: 既にファイルが存在します - ${filePath}`);
    return false;
  }
  writeFileSync(filePath, buildSource(card), 'utf-8');
  console.log(`作成しました: ${filePath} (${card.name})`);
  return true;
}

function main(): void {
  const queries = process.argv
    .slice(2)
    .map(arg => arg.trim())
    .filter(arg => arg.length > 0);
  if (queries.length === 0) {
    console.error('使用方法: bun run create-card <カードID または カード名> [...]');
    process.exit(1);
  }

  const catalog = loadCatalog();
  let failed = false;

  for (const query of queries) {
    const matches = findCards(catalog, query);

    if (matches.length === 0) {
      console.error(`見つかりません: "${query}"`);
      failed = true;
      continue;
    }

    if (matches.length > 1) {
      console.warn(`警告: "${query}" の候補が複数あります。IDを指定してください:`);
      for (const card of matches) {
        console.error(`  ${card.id}\t${card.name}`);
      }
      failed = true;
      continue;
    }

    const [card] = matches;
    if (card && !createCardFile(card)) failed = true;
  }

  if (failed) process.exit(1);
}

main();
