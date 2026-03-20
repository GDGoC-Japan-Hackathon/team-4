import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Clock3,
  ExternalLink,
  FolderOpenDot,
  House,
  NotebookPen,
  ScanSearch,
  Settings2,
  UsersRound,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: '使い方ガイド | narrAI',
  description: 'narrAIの基本操作をスマホ画面で順番に学べる使い方ガイドです。',
};

const quickStart = [
  {
    id: '01',
    title: 'ホームで1投稿する',
    body: '思いついたことを1〜2行入力して送信します。最初は短文で問題ありません。',
    icon: NotebookPen,
  },
  {
    id: '02',
    title: 'AI返信を読む',
    body: '共感コメントや問いかけを確認します。気になる返答だけ拾って続ければOKです。',
    icon: ScanSearch,
  },
  {
    id: '03',
    title: '人物とタグで振り返る',
    body: '@人物 と #タグ から記録を再利用します。次に話すことを決める準備まで完了です。',
    icon: UsersRound,
  },
] as const;

const screenGuides = [
  {
    step: 'Step 1',
    title: 'ホーム / ダッシュボード',
    route: '/dashboard',
    image: '/lp-screenshots/dashboard.png',
    icon: House,
    what: '投稿の作成、最新の動き、次にやること',
    doThis: '1件投稿して、AI返信が返ることを確認',
    tips: ['長文より短文で開始', '投稿後に自分への問いかけを1つ選んで返信'],
  },
  {
    step: 'Step 2',
    title: '人物ページ',
    route: '/people',
    image: '/lp-screenshots/people.png',
    icon: UsersRound,
    what: '相手ごとの履歴、関係性の傾向、次トピック',
    doThis: '最近やり取りした相手を1人開いて、次に話す候補を確認',
    tips: ['会う予定がある相手から優先', '提案トピックをそのままメモに転記'],
  },
  {
    step: 'Step 3',
    title: 'ノートページ',
    route: '/notes',
    image: '/lp-screenshots/notes.png',
    icon: FolderOpenDot,
    what: 'タグごとの記録、テーマ別の振り返り',
    doThis: '気になるタグを1つ開いて、直近3件を読み返す',
    tips: ['タグは増やし過ぎない', '迷ったら #仕事 #家族 など大分類を使う'],
  },
  {
    step: 'Step 4',
    title: '設定ページ',
    route: '/settings',
    image: '/lp-screenshots/settings.png',
    icon: Settings2,
    what: '言語、初期設定、データ関連の操作',
    doThis: '言語メニューの位置を確認して、必要なら変更',
    tips: ['変更前に現在値を確認', '共有端末では設定を最後に見直す'],
  },
] as const;

const faq = [
  {
    q: 'どこから始めるのが最短ですか？',
    a: 'ホームで1投稿 -> AI返信を1つ読む、ここまでで基本体験は完了です。',
  },
  {
    q: '@人物 と #タグ は必須ですか？',
    a: '必須ではありません。最初は本文だけでOKです。慣れてきたら追加してください。',
  },
  {
    q: '毎日使うときのコツはありますか？',
    a: '1日1投稿で十分です。見返しは週1回、人物ページとノートページを中心に行うと続けやすいです。',
  },
] as const;

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#fffdf7] text-[#12232d]">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-56 bg-[radial-gradient(circle_at_5%_0%,rgba(9,133,128,0.22),transparent_35%),radial-gradient(circle_at_95%_5%,rgba(220,146,67,0.2),transparent_36%)]" />

      <header className="sticky top-0 z-30 border-b border-[#eadfcd]/90 bg-[#fffdf7]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 md:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#0b7f77] font-headline text-lg text-white">n</div>
            <div>
              <p className="font-headline text-sm leading-tight tracking-wide">narrAI</p>
              <p className="text-xs text-[#56707d]">使い方ガイド</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" className="hidden border-[#0b7f77]/30 bg-white md:inline-flex">
              <Link href="#guide-map">手順を見る</Link>
            </Button>
            <Button asChild className="bg-[#0b7f77] text-white hover:bg-[#08645e]">
              <Link href="/dashboard">
                アプリを開く
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-14 px-5 pb-20 pt-8 md:px-8 md:pt-12">
        <section className="grid gap-6 rounded-[2rem] border border-[#eadfcd] bg-[linear-gradient(130deg,#fff7e8_0%,#f0fdfa_52%,#e8f2ff_100%)] p-6 md:grid-cols-[1.1fr_0.9fr] md:items-end md:p-9">
          <div className="space-y-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#0b7f77]/25 bg-white/75 px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#0b7f77]">
              Usage First Guide
            </p>
            <h1 className="font-headline text-4xl leading-tight tracking-tight md:text-6xl">
              使い方メインで、
              <br />
              迷わず始める。
            </h1>
            <p className="max-w-xl text-sm leading-7 text-[#355463] md:text-base">
              このページは「何ができるか」よりも「どう使うか」を優先したガイドです。
              スマホの実画面を見ながら、最短3ステップで使い始められます。
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-[#0b7f77] px-6 text-white hover:bg-[#08645e]">
                <Link href="#quick-start">5分クイックスタートへ</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-[#d1c2ad] bg-white/85 text-[#6b4a25] hover:bg-[#fbf3e6]">
                <Link href="#guide-map">画面別ガイドへ</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-3xl border border-[#d7c8b2] bg-white/90 p-5 shadow-[0_24px_60px_-38px_rgba(12,45,61,0.7)]">
            <div className="mb-3 flex items-center gap-2 text-[#0b7f77]">
              <Clock3 className="h-4 w-4" />
              <p className="text-xs font-semibold uppercase tracking-[0.16em]">Start In 5 Minutes</p>
            </div>
            <div className="space-y-3">
              {quickStart.map((step) => {
                const Icon = step.icon;
                return (
                  <article key={step.id} className="rounded-2xl border border-[#ece4d8] bg-[#fffdf8] p-3.5">
                    <div className="mb-1.5 flex items-center gap-2">
                      <span className="rounded-full bg-[#e5f7f5] px-2 py-0.5 text-xs font-semibold text-[#0b7f77]">{step.id}</span>
                      <Icon className="h-4 w-4 text-[#0b7f77]" />
                      <h2 className="font-semibold text-[#132631]">{step.title}</h2>
                    </div>
                    <p className="text-sm leading-6 text-[#4e6876]">{step.body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="quick-start" className="space-y-5">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a0602b]">Quick Start</p>
            <h2 className="font-headline text-3xl tracking-tight md:text-4xl">最初の5分でやること</h2>
            <p className="text-sm leading-7 text-[#4e6876] md:text-base">この順番で進めると、初回で必要な機能を一通り体験できます。</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {quickStart.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.id}
                  className="rounded-3xl border border-[#e8dccb] bg-white p-5 shadow-[0_20px_45px_-32px_rgba(15,50,62,0.5)]"
                >
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#9a6a3f]">Step {step.id}</p>
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#e5f7f5] text-[#0b7f77]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mb-2 font-headline text-2xl leading-tight">{step.title}</h3>
                  <p className="text-sm leading-6 text-[#4e6876]">{step.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="guide-map" className="space-y-5">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a0602b]">Guide Map</p>
            <h2 className="font-headline text-3xl tracking-tight md:text-4xl">スマホ実画面で、手順を追う</h2>
            <p className="text-sm leading-7 text-[#4e6876] md:text-base">
              各カードは「見るポイント」「やること」「つまずき回避」をセットにしています。
              そのまま画面遷移して実操作に移れます。
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {screenGuides.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.step} className="rounded-3xl border border-[#e7dbc8] bg-white p-5">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9a6a3f]">{item.step}</p>
                    <div className="inline-flex items-center gap-1 rounded-full bg-[#eff9f8] px-2.5 py-1 text-xs font-semibold text-[#0b7f77]">
                      <Icon className="h-3.5 w-3.5" />
                      Screen
                    </div>
                  </div>
                  <h3 className="mb-2 font-headline text-2xl leading-tight text-[#112733]">{item.title}</h3>

                  <div className="mb-3 rounded-[1.45rem] border border-[#e6ddcf] bg-[#f7f4ee] p-2">
                    <Image
                      src={item.image}
                      alt={`${item.title} のスマホスクリーンショット`}
                      width={780}
                      height={1688}
                      className="mx-auto h-auto w-full max-w-[260px] rounded-[1rem] border border-[#0f172a]/10 shadow-[0_10px_26px_-16px_rgba(10,22,34,0.75)] md:max-w-[280px]"
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="rounded-xl bg-[#f8fbfb] px-3 py-2 text-sm text-[#34515d]">
                      <span className="font-semibold text-[#16313d]">見るポイント:</span> {item.what}
                    </p>
                    <p className="rounded-xl bg-[#fef6ea] px-3 py-2 text-sm text-[#5f4428]">
                      <span className="font-semibold text-[#5f4428]">やること:</span> {item.doThis}
                    </p>
                    <div className="rounded-xl bg-[#f6f2e8] px-3 py-2 text-sm text-[#3e5662]">
                      <p className="mb-1 font-semibold text-[#2f4855]">つまずき回避</p>
                      {item.tips.map((tip) => (
                        <p key={tip} className="flex gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7f77]" />
                          <span>{tip}</span>
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <Button asChild variant="outline" className="border-[#0b7f77]/35 bg-[#f3fbfa] text-[#0b7f77] hover:bg-[#e8f6f4]">
                      <Link href={item.route}>
                        この画面を開く
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="grid gap-4 rounded-3xl border border-[#decdb5] bg-[linear-gradient(120deg,#fff7e9_0%,#f4fcfb_100%)] p-6 md:grid-cols-2 md:p-8">
          <div>
            <h2 className="mb-2 font-headline text-2xl md:text-3xl">このガイドの見方</h2>
            <p className="mb-4 text-sm leading-7 text-[#3f5d69] md:text-base">
              毎回全部を読む必要はありません。迷っている画面だけカード単位で確認してください。
            </p>
            <div className="space-y-2 text-sm text-[#26414f]">
              <p className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#0b7f77]" /> {'はじめて: Step 1 -> Step 2'}</p>
              <p className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#0b7f77]" /> 週次振り返り: Step 3中心</p>
              <p className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#0b7f77]" /> 設定変更時: Step 4のみ</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#eadfcd] bg-white p-5">
            <div className="mb-2 flex items-center gap-2 text-[#0b7f77]">
              <CircleHelp className="h-4 w-4" />
              <p className="text-xs font-semibold uppercase tracking-[0.16em]">When You Get Stuck</p>
            </div>
            <p className="mb-2 font-semibold text-[#1d3340]">迷ったときはこの順で戻る</p>
            <p className="text-sm leading-6 text-[#496572]">{'1. 直前の画面カードに戻る -> 2. やることを1つだけ実行 -> 3. 反応を見て次へ進む'}</p>
          </div>
        </section>
        <section id="faq" className="space-y-5">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a0602b]">FAQ</p>
            <h2 className="font-headline text-3xl tracking-tight md:text-4xl">よくある質問</h2>
          </div>
          <div className="grid gap-4">
            {faq.map((item) => (
              <article key={item.q} className="rounded-2xl border border-[#e7dbc8] bg-white p-5">
                <h3 className="mb-2 flex items-start gap-2 font-semibold text-[#112733]">
                  <CircleHelp className="mt-1 h-4 w-4 shrink-0 text-[#0b7f77]" />
                  {item.q}
                </h3>
                <p className="text-sm leading-6 text-[#4e6876]">{item.a}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-[#0b7f77]/25 bg-[#0b7f77] px-6 py-9 text-white md:px-10 md:py-10">
          <h2 className="mb-2 font-headline text-3xl leading-tight md:text-4xl">最初の1投稿まで、いまここから。</h2>
          <p className="mb-6 max-w-2xl text-sm leading-7 text-[#cdecea] md:text-base">
            まずはホームで1投稿し、返ってきたAI返信を1つ読むところまで進めてみてください。
            その後に人物ページとノートページを使うと、使い方の全体像が自然に掴めます。
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-[#f4c66c] text-[#5c390e] hover:bg-[#efb754]">
              <Link href="/dashboard">
                いま始める
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/35 bg-transparent text-white hover:bg-white/10">
              <Link href="#guide-map">画面別ガイドに戻る</Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
