import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, getRandomValues } from 'node:crypto';

/**
 * 試合ごとの乱数（シード付き）。
 *
 * - 状態は 128bit（sfc32）。シードは文字列で、SHA-256 から状態を作る。
 *   同じシードなら同じ乱数の列になる（試合の再現・機械学習のため）
 * - シードを指定しないときは暗号論的乱数から 128bit のシードを作る（対戦サーバの既定）。
 *   32bit のシードだと、自分の手札から総当たりでシードを割り出して相手の山札を読めてしまうため
 * - カードの ID は乱数の列を使わず連番にする（ID から乱数の状態を推定されないように）
 */
export class Rng {
  readonly seed: string;
  #a: number;
  #b: number;
  #c: number;
  #d: number;

  constructor(seed: string = Rng.randomSeed()) {
    this.seed = seed;
    const digest = createHash('sha256').update(`rng:${seed}`).digest();
    this.#a = digest.readUInt32LE(0);
    this.#b = digest.readUInt32LE(4);
    this.#c = digest.readUInt32LE(8);
    this.#d = digest.readUInt32LE(12);
    // 最初の出力の偏りを捨てる
    for (let i = 0; i < 12; i++) this.next();
  }

  /** 暗号論的乱数による 128bit のシード（16 進 32 文字） */
  static randomSeed(): string {
    const bytes = getRandomValues(new Uint8Array(16));
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  }

  /** [0, 1) の一様乱数（Math.random の代わり） */
  next(): number {
    const a = this.#a;
    const b = this.#b;
    const c = this.#c;
    const d = this.#d;
    const t = (((a + b) | 0) + d) | 0;
    this.#d = (d + 1) | 0;
    this.#a = b ^ (b >>> 9);
    this.#b = (c + (c << 3)) | 0;
    const r = (c << 21) | (c >>> 11);
    this.#c = (r + t) | 0;
    return (t >>> 0) / 4294967296;
  }

  /** [0, n) の整数 */
  int(n: number): number {
    return Math.floor(this.next() * n);
  }

  /** 内部状態（途中から再開するため） */
  get state(): [number, number, number, number] {
    return [this.#a, this.#b, this.#c, this.#d];
  }

  set state([a, b, c, d]: [number, number, number, number]) {
    this.#a = a | 0;
    this.#b = b | 0;
    this.#c = c | 0;
    this.#d = d | 0;
  }
}

/**
 * 実行中の試合の乱数。Core の公開メソッドがこの文脈の中で処理を進めるので、
 * カードの効果は Core を受け取らなくても、その試合の乱数を使える（await をまたいでも引き継がれる）。
 */
const context = new AsyncLocalStorage<Rng>();

/** rng を実行中の試合の乱数にして fn を実行する */
export function runWithRng<T>(rng: Rng, fn: () => T): T {
  if (context.getStore() === rng) return fn();
  return context.run(rng, fn);
}

/** 実行中の試合の乱数（無ければ undefined） */
export function currentRng(): Rng | undefined {
  return context.getStore();
}

/**
 * [0, 1) の一様乱数。試合の中なら試合の乱数を、外なら Math.random を使う。
 * エンジンとカードの効果では Math.random の代わりにこれを使う。
 */
export function random(): number {
  const rng = context.getStore();
  return rng ? rng.next() : Math.random();
}
