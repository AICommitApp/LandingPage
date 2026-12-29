import test from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(testDir, '..');
const buildMarker = path.join(root, '.next', 'server', 'pages', 'index.html');
const robotsPath = path.join(root, 'public', 'robots.txt');
const sitemapPath = path.join(root, 'public', 'sitemap.xml');
const llmsPath = path.join(root, 'public', 'llms.txt');
const llmsFullPath = path.join(root, 'public', 'llms-full.txt');
const indexMarkdownPath = path.join(root, 'public', 'index.md');
const aiAgentManifestPath = path.join(root, 'public', '.well-known', 'ai-agent.json');
const screenshotsDir = path.join(root, 'public', 'screenshots');
let hasBuilt = false;

function ensureProductionBuild() {
  if (hasBuilt) return;
  execSync('npm run build', {
    cwd: root,
    stdio: 'pipe',
    env: { ...process.env, NEXT_PUBLIC_SITE_URL: 'https://aicommit.app' },
  });
  hasBuilt = true;
}

test('homepage build output contains SSR SEO content and metadata', () => {
  ensureProductionBuild();

  const html = readFileSync(buildMarker, 'utf8');

  assert.match(html, /AI Commit Message Generator for JetBrains IDEs/);
  assert.match(html, /<h1[^>]*>AI commit messages for JetBrains IDEs<\/h1>/);
  for (const heading of [
    'One diff, three formats',
    'Bring your own provider',
    'What leaves your IDE, and where it goes',
    'Six releases since September',
    'Questions',
  ]) {
    assert.ok(html.includes(`>${heading}</h2>`), `home page should have the heading "${heading}"`);
  }
  // Inner pages link to these anchors.
  for (const id of ['features', 'reviews', 'compatibility-faq']) {
    assert.ok(html.includes(`id="${id}"`), `home page should keep #${id}`);
  }
  assert.doesNotMatch(html, /animate-pulse/);

  assert.match(html, /<link rel="canonical" href="https:\/\/aicommit\.app\/"/);
  assert.match(html, /<meta property="og:url" content="https:\/\/aicommit\.app\/"/);
  assert.match(html, /<meta property="og:image" content="https:\/\/aicommit\.app\/og-image\.jpg"/);
  assert.match(html, /<meta name="twitter:image" content="https:\/\/aicommit\.app\/og-image\.jpg"/);
  assert.match(html, /<link rel="alternate" type="text\/plain" title="AICommit for LLMs" href="https:\/\/aicommit\.app\/llms\.txt"/);
  assert.match(html, /<link rel="alternate" type="text\/markdown" title="AICommit Markdown Snapshot" href="https:\/\/aicommit\.app\/index\.md"/);

  assert.match(html, /"@type":"WebSite"/);
  assert.match(html, /"@type":"Organization"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"FAQPage"/);
  assert.match(html, /"applicationCategory":"DeveloperApplication"/);
  assert.match(html, /"operatingSystem":"JetBrains IDEs"/);
  assert.match(html, /"@type":"AggregateRating"/);
  assert.match(html, /"@type":"Offer"/);
  assert.match(html, /"priceCurrency":"USD"/);
  assert.match(html, /"@type":"InteractionCounter"/);

  // The home page uses its own fonts, so the inner pages' 1 MB of Zed Sans must not be preloaded.
  const fontPreloads = [...html.matchAll(/<link rel="preload"[^>]*as="font"[^>]*>/g)];
  assert.ok(fontPreloads.length <= 1, `expected at most one preloaded font, got ${fontPreloads.length}`);
});

test('homepage structured data matches the visible copy', () => {
  ensureProductionBuild();

  const html = readFileSync(buildMarker, 'utf8');
  const [, json] = html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s);
  const graph = JSON.parse(json)['@graph'];
  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<!-- -->/g, '')
    .replace(/&#x27;/g, "'");

  const faq = graph.find((node) => node['@type'] === 'FAQPage').mainEntity;
  assert.ok(faq.length > 0);
  for (const { name, acceptedAnswer } of faq) {
    assert.ok(text.includes(name), `question should be on the page: ${name}`);
    assert.ok(text.includes(acceptedAnswer.text), `answer should be on the page: ${name}`);
  }

  const { aggregateRating, interactionStatistic } = graph.find(
    (node) => node['@type'] === 'SoftwareApplication'
  );
  assert.ok(text.includes(interactionStatistic.userInteractionCount.toLocaleString('en-US')));
  assert.ok(text.includes(`${aggregateRating.ratingValue} out of 5`));
  assert.ok(text.includes(`${aggregateRating.ratingCount} ratings`));

  const manifest = JSON.parse(readFileSync(aiAgentManifestPath, 'utf8'));
  assert.equal(manifest.traction.installs, interactionStatistic.userInteractionCount);
  assert.equal(manifest.traction.rating, aggregateRating.ratingValue);
});

test('robots.txt and sitemap.xml are published with absolute canonical URLs', () => {
  assert.ok(existsSync(robotsPath), 'robots.txt should exist');
  assert.ok(existsSync(sitemapPath), 'sitemap.xml should exist');

  const robots = readFileSync(robotsPath, 'utf8');
  const sitemap = readFileSync(sitemapPath, 'utf8');

  assert.match(robots, /User-agent:\s*\*/);
  assert.match(robots, /Allow:\s*\//);
  assert.match(robots, /User-agent:\s*GPTBot/);
  assert.match(robots, /User-agent:\s*ClaudeBot/);
  assert.match(robots, /User-agent:\s*PerplexityBot/);
  assert.match(robots, /User-agent:\s*Google-Extended/);
  assert.match(robots, /Sitemap:\s*https:\/\/aicommit\.app\/sitemap\.xml/);
  assert.match(robots, /LLMs:\s*https:\/\/aicommit\.app\/llms\.txt/);

  assert.match(sitemap, /<loc>https:\/\/aicommit\.app\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/aicommit\.app\/changelog<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/aicommit\.app\/capabilities<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/aicommit\.app\/deepseek<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/aicommit\.app\/ollama<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/aicommit\.app\/ai-commit-message-intellij<\/loc>/);
});

test('agent-readable markdown and manifest files are published', () => {
  for (const file of [llmsPath, llmsFullPath, indexMarkdownPath, aiAgentManifestPath]) {
    assert.ok(existsSync(file), `${path.basename(file)} should exist`);
  }

  const llms = readFileSync(llmsPath, 'utf8');
  const llmsFull = readFileSync(llmsFullPath, 'utf8');
  const indexMarkdown = readFileSync(indexMarkdownPath, 'utf8');
  const manifest = JSON.parse(readFileSync(aiAgentManifestPath, 'utf8'));

  assert.match(llms, /^# AICommit/m);
  assert.match(llms, /> AICommit is a JetBrains plugin/);
  assert.match(llms, /\[Full agent context\]\(https:\/\/aicommit\.app\/llms-full\.txt\)/);
  assert.match(llms, /\[JetBrains Marketplace\]\(https:\/\/plugins\.jetbrains\.com\/plugin\/21289-aicommit\/\)/);

  assert.match(llmsFull, /## Agent and API surface/);
  assert.match(llmsFull, /AICommit does not operate a public HTTP API, OAuth authorization server, MCP server, or A2A task endpoint/);
  assert.match(llmsFull, /OpenAI, Azure OpenAI, Google Gemini, Anthropic Claude, DeepSeek, and Ollama/);
  assert.match(llmsFull, /DeepSeek is a first-class provider/);
  assert.match(llms, /DeepSeek/);
  assert.match(llms, /https:\/\/aicommit\.app\/changelog/);
  assert.match(llms, /https:\/\/aicommit\.app\/capabilities/);
  assert.match(llms, /https:\/\/aicommit\.app\/deepseek/);
  assert.match(llms, /https:\/\/aicommit\.app\/ollama/);
  assert.match(llms, /https:\/\/aicommit\.app\/ai-commit-message-intellij/);

  assert.match(indexMarkdown, /^# AI Commit Message Generator for JetBrains IDEs/m);
  assert.match(indexMarkdown, /\[Install AICommit on JetBrains Marketplace\]\(https:\/\/plugins\.jetbrains\.com\/plugin\/21289-aicommit\/\)/);

  assert.equal(manifest.name, 'AICommit');
  assert.equal(manifest.homepage, 'https://aicommit.app/');
  assert.equal(manifest.capabilities.generateCommitMessages.surface, 'JetBrains IDE plugin');
});

test('root response advertises agent-readable alternates with Link headers', async () => {
  const { default: nextConfig } = await import(pathToFileURL(path.join(root, 'next.config.js')).href);
  const routes = await nextConfig.headers();
  const rootHeaders = routes.find((route) => route.source === '/');

  assert.ok(rootHeaders, 'root route headers should be configured');

  const linkHeaderValues = rootHeaders.headers
    .filter((header) => header.key.toLowerCase() === 'link')
    .map((header) => header.value);
  assert.equal(linkHeaderValues.length, 1, 'root route should publish a single combined Link header');

  const linkHeaders = linkHeaderValues[0];
  assert.match(linkHeaders, /<https:\/\/aicommit\.app\/llms\.txt>;\s*rel="describedby"/);
  assert.match(linkHeaders, /<https:\/\/aicommit\.app\/index\.md>;\s*rel="alternate"/);
  assert.match(linkHeaders, /<https:\/\/aicommit\.app\/\.well-known\/ai-agent\.json>;\s*rel="service-desc"/);
});

test('canonical host redirects and non-page agent resources are not search-index candidates', async () => {
  const { default: nextConfig } = await import(pathToFileURL(path.join(root, 'next.config.js')).href);
  const redirects = await nextConfig.redirects();
  const headers = await nextConfig.headers();

  assert.deepEqual(redirects, [
    {
      source: '/:path*',
      has: [
        {
          type: 'host',
          value: 'www.aicommit.app',
        },
      ],
      destination: 'https://aicommit.app/:path*',
      permanent: true,
    },
  ]);

  for (const source of ['/index.md', '/llms.txt', '/llms-full.txt', '/.well-known/ai-agent.json']) {
    const routeHeaders = headers.find((route) => route.source === source)?.headers ?? [];
    assert.ok(
      routeHeaders.some(
        (header) =>
          header.key === 'X-Robots-Tag' &&
          header.value === 'noindex, follow'
      ),
      `${source} should be crawlable but explicitly excluded from search indexing`
    );
  }
});

test('inner pages ship unique titles, descriptions, and canonical URLs', () => {
  ensureProductionBuild();

  const pages = [
    {
      file: 'changelog.html',
      title: 'AICommit changelog | What shipped',
      description: 'Public changelog for the AICommit JetBrains plugin',
      canonical: 'https://aicommit.app/changelog',
      required: ['Thinking Mode', '3.7.0', '3.6.1'],
    },
    {
      file: 'capabilities.html',
      title: 'What AICommit ships | Sourced capabilities',
      description: 'Sourced list of what AICommit actually does',
      canonical: 'https://aicommit.app/capabilities',
      required: ['CHANGELOG v3.7.0', 'not inserted into the commit', 'vendor.isVerified'],
    },
    {
      file: 'deepseek.html',
      title: 'DeepSeek commit messages in JetBrains IDEs | AICommit',
      description: 'Use DeepSeek as a first-class provider in AICommit',
      canonical: 'https://aicommit.app/deepseek',
      required: ['Thinking Mode', 'never inserted into your commit'],
    },
    {
      file: 'ollama.html',
      title: 'Local AI commit messages with Ollama | AICommit',
      description: 'Generate commit messages locally with Ollama',
      canonical: 'https://aicommit.app/ollama',
      required: ['One-click local setup', 'never leave your machine'],
    },
    {
      file: 'ai-commit-message-intellij.html',
      title: 'AI commit message generator for IntelliJ IDEA | AICommit',
      description: 'Generate an AI commit message from your staged diff',
      canonical: 'https://aicommit.app/ai-commit-message-intellij',
      required: ['Commit tool window', 'DeepSeek'],
    },
  ];

  for (const page of pages) {
    const htmlPath = path.join(root, '.next', 'server', 'pages', page.file);
    assert.ok(existsSync(htmlPath), `${page.file} should be in the production build`);
    const html = readFileSync(htmlPath, 'utf8');
    assert.match(html, new RegExp(page.title.replace(/[|]/g, '\\|')));
    assert.match(html, new RegExp(page.description));
    assert.match(html, new RegExp(`<link rel="canonical" href="${page.canonical}"`));
    for (const needle of page.required) {
      assert.match(html, new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    }
  }
});

test('only finished posts and measurements reach production', () => {
  ensureProductionBuild();

  const pagesDir = path.join(root, '.next', 'server', 'pages');
  const home = readFileSync(buildMarker, 'utf8');
  const sitemap = readFileSync(sitemapPath, 'utf8');
  const llms = readFileSync(llmsPath, 'utf8');

  const posts = JSON.parse(readFileSync(path.join(root, 'lib', 'blog-posts.json'), 'utf8'));
  for (const { slug, title, published } of posts) {
    const file = path.join(pagesDir, 'blog', `${slug}.html`);
    const url = `https://aicommit.app/blog/${slug}`;
    if (published) {
      const html = readFileSync(file, 'utf8');
      assert.ok(html.includes(title), `${slug}: the title should be on the page`);
      assert.ok(html.includes(`<link rel="canonical" href="${url}"`), `${slug}: canonical URL`);
      assert.match(html, /"@type":"BlogPosting"/);
    } else {
      assert.ok(!existsSync(file), `${slug} is a draft and should not be built`);
    }
    assert.equal(sitemap.includes(`<loc>${url}</loc>`), Boolean(published), `${slug}: sitemap.xml`);
    assert.equal(llms.includes(url), Boolean(published), `${slug}: llms.txt`);
  }

  const hasBlog = posts.some(({ published }) => published);
  assert.equal(existsSync(path.join(pagesDir, 'blog.html')), hasBlog, 'the blog index needs a published post');
  assert.equal(home.includes('href="/blog"'), hasBlog, 'the home page should link to the blog once it exists');

  const { environment, measurements, fileCounts, repeatRun } = JSON.parse(
    readFileSync(path.join(root, 'lib', 'performance-data.json'), 'utf8')
  );
  const values = [...Object.values(environment), ...[...measurements, ...fileCounts, repeatRun].flatMap(Object.values)];
  const article = posts.find(({ slug }) => slug === 'making-aicommit-faster');
  assert.equal(
    home.includes('id="performance"'),
    Boolean(article?.published) && values.every((value) => value !== null),
    'the comparison should appear once every number is in and the article is published'
  );
  assert.doesNotMatch(home, /Not measured yet/);
});

test('site copy does not name or link a third-party plugin', () => {
  const roots = ['lib', 'components', 'pages', 'public'];
  const files = [];
  for (const dir of roots) {
    const walk = (current) => {
      for (const entry of readdirSync(path.join(root, current))) {
        const rel = path.join(current, entry);
        const abs = path.join(root, rel);
        if (statSync(abs).isDirectory()) walk(rel);
        else if (/\.(ts|tsx|txt|md|json|xml|mjs)$/.test(entry)) files.push(abs);
      }
    };
    walk(dir);
  }

  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /Blarc/);
    assert.doesNotMatch(text, /21335/);
    assert.doesNotMatch(text, /ai-commits-intellij-plugin/);
    assert.doesNotMatch(text, /ko-fi\.com\/blarc/i);
    assert.doesNotMatch(text, /github\.com\/rosuH\/AICommit\/blob/);
  }
});

test('homepage provider copy includes DeepSeek and omits stale in-editor claims', () => {
  ensureProductionBuild();

  const html = readFileSync(buildMarker, 'utf8');
  assert.match(html, /DeepSeek/);
  assert.doesNotMatch(html, /code optimization/i);
  assert.doesNotMatch(html, /code explanation/i);
  assert.doesNotMatch(html, /documentation generation/i);
  assert.doesNotMatch(html, /code conversion/i);
});

test('screenshot source assets are webp and kept compact', () => {
  const files = readdirSync(screenshotsDir).sort();
  const totalBytes = files.reduce((sum, file) => sum + statSync(path.join(screenshotsDir, file)).size, 0);

  for (const file of ['s_0_action_icon.webp', 's_1_commit_panel.webp', 's_2_template.webp']) {
    assert.ok(files.includes(file), `missing screenshot ${file}`);
  }
  assert.ok(files.every((file) => file.endsWith('.webp')), `expected only webp, got ${files.join(', ')}`);
  assert.ok(totalBytes < 400 * 1024, `expected screenshots under 400KB total, got ${totalBytes}`);
});
