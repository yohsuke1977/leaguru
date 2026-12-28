// 自動投稿のコミットを push する。断られたら最新の main を取り込んでやり直す（最大3回）。
//
// なぜ: daily-digest のネタ補充が月曜の同じころに push するので、先を越されると push が断られる
//（2026-12-28 に regiato-lp で実際に起きた）。そうなると、記事が公開されずに消える。
//
// ネタ帳の一番後ろのネタを使った回は、補充（末尾への追加）と行が隣り合って rebase が止まる。
// そのときは最新のネタ帳に、こちらが変えた項目（done・slug など）だけを付け直す。
// ネタ帳以外がぶつかったら、勝手に決めずに失敗で終わる。
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const QUEUE = 'content/blog-queue.json';
const TRIES = 3;
const BRANCH = 'main';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const ok = (...args) => { try { git(...args); return true; } catch { return false; } };
const queueAt = (rev) => JSON.parse(git('show', `${rev}:${QUEUE}`));

// base→ours で変わった項目だけを theirs に写す
function mergeQueue(base, ours, theirs) {
  const find = (q, keyword) => q.topics.find((t) => t.keyword === keyword);
  for (const t of ours.topics) {
    const before = find(base, t.keyword) ?? {};
    const target = find(theirs, t.keyword);
    if (!target) continue;
    for (const k of new Set([...Object.keys(before), ...Object.keys(t)])) {
      if (JSON.stringify(before[k]) === JSON.stringify(t[k])) continue;
      if (k in t) target[k] = t[k];
      else delete target[k];
    }
  }
  return theirs;
}

function takeLatest() {
  git('fetch', 'origin', BRANCH);
  const ours = git('rev-parse', 'HEAD').trim();
  const base = git('merge-base', ours, 'FETCH_HEAD').trim();
  const theirs = git('rev-parse', 'FETCH_HEAD').trim();
  if (ok('rebase', '--autostash', theirs)) return;

  const conflicted = git('diff', '--name-only', '--diff-filter=U').trim().split('\n');
  if (conflicted.length !== 1 || conflicted[0] !== QUEUE) {
    ok('rebase', '--abort');
    throw new Error(`ネタ帳以外がぶつかった: ${conflicted.join(', ')}`);
  }
  const merged = mergeQueue(queueAt(base), queueAt(ours), queueAt(theirs));
  writeFileSync(QUEUE, JSON.stringify(merged, null, 2) + '\n');
  git('add', QUEUE);
  git('-c', 'core.editor=true', 'rebase', '--continue');
  console.log('ネタ帳がぶつかったので、最新のネタ帳に印を付け直した');
}

for (let i = 1; i <= TRIES; i++) {
  if (ok('push', 'origin', `HEAD:${BRANCH}`)) {
    console.log(`push 完了（${i}回目）`);
    process.exit(0);
  }
  if (i === TRIES) break;
  console.log(`push できなかった（${i}/${TRIES}）。最新の ${BRANCH} を取り込んでやり直す`);
  takeLatest();
}
console.log(`::error::${TRIES}回とも push できなかった`);
process.exit(1);
