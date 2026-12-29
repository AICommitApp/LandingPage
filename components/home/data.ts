import type { ComponentType, SVGProps } from 'react';
import Azure from '@lobehub/icons/es/Azure/components/Mono';
import Claude from '@lobehub/icons/es/Claude/components/Mono';
import DeepSeek from '@lobehub/icons/es/DeepSeek/components/Mono';
import Gemini from '@lobehub/icons/es/Gemini/components/Mono';
import Ollama from '@lobehub/icons/es/Ollama/components/Mono';
import OpenAI from '@lobehub/icons/es/OpenAI/components/Mono';

type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;

export type Provider = {
  name: string;
  Icon: Icon | null;
  /** First-run default in plugin 3.10 (Constants.kt), or what the user supplies. */
  model: string;
  modelIsId: boolean;
  endpoint: string;
};

export const PROVIDERS: readonly Provider[] = [
  {
    name: 'OpenAI',
    Icon: OpenAI as Icon,
    model: 'gpt-6.2-sol',
    modelIsId: true,
    endpoint: 'api.openai.com, or the base URL you set',
  },
  {
    name: 'Claude',
    Icon: Claude as Icon,
    model: 'claude-sonnet-5-6',
    modelIsId: true,
    endpoint: 'api.anthropic.com, or the base URL you set',
  },
  {
    name: 'Gemini',
    Icon: Gemini as Icon,
    model: 'gemini-3.8-flash',
    modelIsId: true,
    endpoint: 'generativelanguage.googleapis.com',
  },
  {
    name: 'DeepSeek',
    Icon: DeepSeek as Icon,
    model: 'deepseek-flash',
    modelIsId: true,
    endpoint: 'api.deepseek.com',
  },
  {
    name: 'Azure OpenAI',
    Icon: Azure as Icon,
    model: 'Your deployment',
    modelIsId: false,
    endpoint: 'Your Azure resource',
  },
  {
    name: 'Ollama',
    Icon: Ollama as Icon,
    model: 'Any model you have pulled',
    modelIsId: false,
    endpoint: 'localhost:11434, or the host you set',
  },
  {
    name: 'OpenAI-compatible',
    Icon: null,
    model: 'The models you add',
    modelIsId: false,
    endpoint: 'Your endpoint. You can save several profiles.',
  },
];

export const TEMPLATES = [
  {
    name: 'Conventional Commit',
    menuName: 'Conventional Commit (English)',
    summary: 'Type, scope and a short lower-case subject, then bullets for what changed and why.',
    lang: 'en',
  },
  {
    name: 'Chinese Release Notes',
    menuName: 'Chinese Release Notes (Structured)',
    summary: 'A title, then fixed sections for the overview, the details and how it was tested.',
    lang: 'zh-CN',
  },
  {
    name: 'Bugfix + Regression Checklist',
    menuName: 'Bugfix + Regression Checklist',
    summary: 'Four labelled lines, so a reviewer can see the cause, the fix, the tests and the impact.',
    lang: 'en',
  },
] as const;

export type DiffLine = { kind: 'hunk' | 'context' | 'add' | 'remove'; text: string };

export type SampleChange = {
  label: string;
  files: readonly string[];
  diff: readonly DiffLine[];
  /** One sample message per entry in TEMPLATES, same order. */
  messages: readonly [string, string, string];
};

const diff = (source: string): DiffLine[] =>
  source.split('\n').map((line) => {
    if (line.startsWith('@@ ')) return { kind: 'hunk', text: line.slice(3) };
    if (line.startsWith('+')) return { kind: 'add', text: line.slice(2) };
    if (line.startsWith('-')) return { kind: 'remove', text: line.slice(2) };
    return { kind: 'context', text: line.slice(2) };
  });

export const SAMPLE_CHANGES: readonly SampleChange[] = [
  {
    label: 'Kotlin: truncated stream',
    files: ['SseReader.kt', 'BaseUrlValidator.kt', 'SseReaderTest.kt'],
    diff: diff(`@@ SseReader.kt  readEvents()
  while (true) {
      val line = source.readUtf8Line()
-     if (line == null) throw StreamException("unexpected end")
+     if (line == null) {
+         if (buffer.isNotEmpty()) return Eof.Recoverable(buffer)
+         throw StreamException("stream ended before any content")
+     }
      if (line == "[DONE]") return Eof.Complete(buffer)
      buffer += parse(line)
  }`),
    messages: [
      `fix(provider): handle truncated SSE streams in Responses API

- Treat a missing [DONE] after partial content as a recoverable EOF
- Report malformed base URLs as configuration errors instead of 5xx
- Add regression fixtures for truncated and binary-only streams`,
      `修复 Responses API 流被截断时的报错

【概述】流式响应中途断开时，保留已收到的内容。
【细节】
1. 缺少 [DONE] 但已有内容时，按可恢复的结尾处理。
2. 格式错误的 Base URL 归为配置错误。
【测试】新增截断流和纯二进制流的回归样本。`,
      `fix(provider): keep content from truncated streams

- Root cause: a stream that closed without [DONE] was treated as a failure.
- Fix: return the buffered content as a recoverable end of stream.
- Regression: SseReaderTest covers truncated and binary-only streams.
- Impact: Responses API streaming only.`,
    ],
  },
  {
    label: 'TypeScript: invoice export',
    files: ['InvoiceList.tsx', 'InvoiceList.test.tsx'],
    diff: diff(`@@ InvoiceList.tsx
  const rows = applyFilters(invoices, filters)
  const exportCsv = () =>
-   download(toCsv(invoices), "invoices.csv")
+   download(toCsv(rows), \`invoices-\${range.label}.csv\`)

  <Toolbar>
-   <Button onClick={exportCsv}>Export all</Button>
+   <Button onClick={exportCsv} disabled={rows.length === 0}>
+     Export {rows.length} rows
+   </Button>`),
    messages: [
      `fix(invoices): export only the filtered rows

- Pass the filtered rows to toCsv instead of the full list
- Put the selected date range in the file name
- Show the row count and disable the button when nothing matches`,
      `修复发票导出忽略筛选条件的问题

【概述】导出的 CSV 与筛选后的列表保持一致。
【细节】
1. InvoiceList 向 toCsv 传入筛选后的行。
2. 文件名加入所选日期范围。
3. 按钮显示行数，没有匹配结果时禁用。
【测试】InvoiceList.test.tsx 新增筛选后导出的用例。`,
      `fix(invoices): export only the filtered rows

- Root cause: the export handler used the full invoice list, not the filtered rows.
- Fix: pass the filtered rows to toCsv and add the date range to the file name.
- Regression: InvoiceList.test.tsx exports with an active filter.
- Impact: invoice list only. The button is disabled when nothing matches.`,
    ],
  },
  {
    label: 'Python: order list',
    files: ['orders/views.py', 'orders/tests/test_views.py'],
    diff: diff(`@@ orders/views.py
  @login_required
  def order_list(request):
-     orders = Order.objects.filter(user=request.user)
+     orders = (
+         Order.objects.filter(user=request.user)
+         .prefetch_related("items__product")
+     )
      return render(
          request, "orders/list.html", {"orders": orders}
      )`),
    messages: [
      `refactor(orders): load line items with the order list

- Prefetch items and products instead of querying once per order
- Assert the query count in test_order_list`,
      `订单列表一次性加载商品明细

【概述】订单列表不再为每个订单单独查询明细。
【细节】
1. order_list 用 prefetch_related 预取 items 和 product。
2. test_order_list 断言固定的查询次数。
【测试】运行 orders 测试，模板和返回数据不变。`,
      `fix(orders): stop querying items once per order

- Root cause: the template read order.items for each row, one query per order.
- Fix: prefetch items and products in order_list.
- Regression: test_order_list asserts a fixed query count.
- Impact: order list view only.`,
    ],
  },
];

/** Splits a sample message into its subject and body. */
export const splitMessage = (message: string) => {
  const end = message.indexOf('\n');
  if (end < 0) return { subject: message, body: '' };
  return { subject: message.slice(0, end), body: message.slice(end).replace(/^\n+/, '') };
};

/**
 * The Kotlin change cut into strips, shown above the message in the formats
 * section. `bullet` is the line of the message that a strip explains.
 */
export const DIFF_STRIPS = [
  { kind: 'remove', text: 'throw StreamException("eof")', bullet: 0 },
  { kind: 'add', text: 'if (buffer.isNotEmpty())', bullet: 0 },
  { kind: 'add', text: 'return Eof.Recoverable(buffer)', bullet: 0 },
  { kind: 'remove', text: 'return ServerError(502)', bullet: 1 },
  { kind: 'add', text: 'return ConfigError.BadBaseUrl', bullet: 1 },
  { kind: 'add', text: 'fixture("truncated.sse")', bullet: 2 },
  { kind: 'add', text: 'fixture("binary-only.sse")', bullet: 2 },
] as const;

/**
 * For each template, the strips (by `bullet` above) that each line of the
 * Kotlin sample message describes. One entry per non-empty line.
 */
export const LINE_SOURCES: readonly (readonly (readonly number[])[])[] = [
  [[0, 1, 2], [0], [1], [2]],
  [[0, 1, 2], [0], [0, 1], [0], [1], [2]],
  [[0], [0], [0], [2], [0]],
];

export const IDES = [
  'IntelliJ IDEA',
  'PyCharm',
  'WebStorm',
  'GoLand',
  'Rider',
  'PhpStorm',
  'RubyMine',
  'CLion',
  'DataGrip',
  'DataSpell',
  'RustRover',
  'Android Studio',
  'MPS',
] as const;

export const HOME_RELEASES = [
  {
    version: '3.10.0',
    date: '2026-12-29',
    summary:
      'Commits with many files start faster. If you tick only some hunks of a file, only those are sent. Works with the certificates and proxy login of your IDE.',
  },
  {
    version: '3.9.0',
    date: '2026-12-26',
    summary:
      'Tool window and Settings redesigned as one set. Adds GPT-6.2 and 6.3, Claude Sonnet 5.6, Opus 5.6 and Fable 5.2, and new Gemini 4 models.',
  },
  {
    version: '3.8.2',
    date: '2026-12-06',
    summary: 'Large diffs generate faster, with fewer round trips to the provider.',
  },
  {
    version: '3.8.1',
    date: '2026-11-21',
    summary:
      "Oversized files fall back to summaries. Errors now tell you whether it's the key, the quota or an outage. Interrupted streams no longer leave generation stuck.",
  },
  {
    version: '3.8.0',
    date: '2026-10-18',
    summary:
      'Tool window redesigned around the message. Adds GPT-6, Claude 5.5 and Fable 5.1, Gemini 3.8 Flash and 4 Argon, and DeepSeek Flash.',
  },
  {
    version: '3.7.5',
    date: '2026-09-12',
    summary:
      'The model list refreshes in the background, so Settings stays responsive. Seven retired models left the presets.',
  },
] as const;

/** "2026-12-06" to "6 December 2026", the same on the server and in any browser. */
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));

export type FaqItem = { question: string; answer: string };

/** Shown on the home page and mirrored in its FAQPage JSON-LD. */
export const HOME_QUESTIONS: readonly FaqItem[] = [
  {
    question: 'My IDE already has an AI assistant. Why add this?',
    answer:
      'If you like the commit messages it writes, you may not need AICommit. Choose AICommit to use your own API key or a local model, set the message format yourself, and keep a history of generated messages for each project.',
  },
  {
    question: 'Does it commit for me?',
    answer:
      'No. It puts the text in the commit message field. You read it, edit it if you want, and commit.',
  },
  {
    question: 'Can my code stay on my machine?',
    answer:
      "Yes, if you use Ollama on the same machine. With any other provider, the staged changes go to that provider's endpoint.",
  },
  {
    question: 'What does model usage cost?',
    answer:
      'It depends on the provider, the model and the size of the diff. The provider bills you directly, and AICommit adds nothing on top.',
  },
  {
    question: 'Which IDE versions work?',
    answer:
      'JetBrains IDEs from 2022.3, RustRover from 2024.1, and Android Studio from Giraffe.',
  },
];
