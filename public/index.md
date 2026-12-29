# AI Commit Message Generator for JetBrains IDEs

Last updated: 2026-12-29

AICommit is a JetBrains plugin that reads your staged changes and writes the commit message inside the IDE. You choose the provider and the model, and you review the text before it goes in.

[Install AICommit on JetBrains Marketplace](https://plugins.jetbrains.com/plugin/21289-aicommit/)

30-day free trial, then from $1 a month.

- 26,003 installs on JetBrains Marketplace
- 4.5 out of 5 from 15 ratings
- Version 3.10.0, released 29 December 2026

Figures as of 29 December 2026.

## The wait, before and after

This is the work AICommit does before the model starts writing. The time your provider takes is not included.

| Step | Before | After | Versions |
| --- | --- | --- | --- |
| Reading 40 changed files, first generation after the IDE starts | 581 ms | 92.4 ms | 3.9.0 to 3.10.0 |
| A new file with 40,000 lines, working out its diff | 5.3 s | 2.27 ms | 3.8.1 to 3.8.2 |
| A 20,000-line file, rewritten, working out its diff | 6.3 s | 9.96 ms | 3.8.1 to 3.8.2 |
| An ordinary commit with Claude, requests that only count tokens | 3 requests | 0 requests | 3.8.1 to 3.8.2 |

Median of repeated runs inside the IDE. IntelliJ IDEA Community 2022.3, Apple M5 Pro, 48 GB, macOS 27.4. [All results and how we measured them](https://aicommit.app/blog/making-aicommit-faster)

## IDEs

IntelliJ IDEA, PyCharm, WebStorm, GoLand, Rider, PhpStorm, RubyMine, CLion, DataGrip, DataSpell, RustRover, Android Studio, and MPS.

## One diff, three formats

The built-in prompt templates. Use one as it is, or write a prompt with your team's own rules.

- Conventional Commit: type, scope and a short lower-case subject, then bullets for what changed and why.
- Chinese Release Notes: a title, then fixed sections for the overview, the details and how it was tested.
- Bugfix + Regression Checklist: four labelled lines for the cause, the fix, the tests and the impact.

## Bring your own provider

AICommit doesn't run or resell a model. Add your API key, or point it at Ollama.

| Provider | Default model in 3.10 | Where the staged diff goes |
| --- | --- | --- |
| OpenAI | gpt-6.2-sol | api.openai.com, or the base URL you set |
| Claude | claude-sonnet-5-6 | api.anthropic.com, or the base URL you set |
| Gemini | gemini-3.8-flash | generativelanguage.googleapis.com |
| DeepSeek | deepseek-flash | api.deepseek.com |
| Azure OpenAI | Your deployment | Your Azure resource |
| Ollama | Any model you have pulled | localhost:11434, or the host you set |
| OpenAI-compatible | The models you add | Your endpoint. You can save several profiles. |

## What leaves your IDE, and where it goes

- To your provider: when you generate a message, the staged changes and your prompt instructions go to the endpoint you configured.
- To us, unless you turn it off: anonymous reliability data, which is basic IDE and plugin information, the provider, whether generation worked, and the error category. The switch is in Settings, under AI Commit, About.
- Never to us: your code, diffs, commit messages, prompts, API keys and provider endpoints.

With Ollama on localhost, the diff stays on your machine. If you point Ollama at a remote host, the diff goes to that host.

## How it handles real commits

- Large diffs: split into parts that fit the model. Version 3.8.2 made this faster, with fewer round trips to your provider.
- Oversized files: a file that is too big or can't be read is described by a summary, so the rest of the commit still gets a message.
- New and renamed files: their text changes are part of what the model reads, with paths relative to the project.
- History: each project keeps its own generated messages, so you can go back to an earlier one.
- Interface languages: English, 简体中文, 日本語 and 한국어.

## Pricing

Both licenses start with a 30-day free trial. They are per user and sold through JetBrains Marketplace.

| License | Monthly | Year one | Year two | Year three on |
| --- | --- | --- | --- | --- |
| Personal | $1 | $10 | $8 | $6 |
| Commercial | $3 | $30 | $24 | $18 |

Year one to three are yearly plans. US prices before tax. Your provider bills you for model usage separately. A local Ollama model has no usage fee.

## Releases since September

- 3.10.0 (29 December 2026): Commits with many files start faster. If you tick only some hunks of a file, only those are sent. Works with the certificates and proxy login of your IDE.
- 3.9.0 (26 December 2026): Tool window and Settings redesigned as one set. Adds GPT-6.2 and 6.3, Claude Sonnet 5.6, Opus 5.6 and Fable 5.2, and new Gemini 4 models.
- 3.8.2 (6 December 2026): Large diffs generate faster, with fewer round trips to the provider.
- 3.8.1 (21 November 2026): Oversized files fall back to summaries. Errors now tell you whether it's the key, the quota or an outage. Interrupted streams no longer leave generation stuck.
- 3.8.0 (18 October 2026): Tool window redesigned around the message. Adds GPT-6, Claude 5.5 and Fable 5.1, Gemini 3.8 Flash and 4 Argon, and DeepSeek Flash.
- 3.7.5 (12 September 2026): The model list refreshes in the background, so Settings stays responsive. Seven retired models left the presets.

## Questions

### My IDE already has an AI assistant. Why add this?

If you like the commit messages it writes, you may not need AICommit. Choose AICommit to use your own API key or a local model, set the message format yourself, and keep a history of generated messages for each project.

### Does it commit for me?

No. It puts the text in the commit message field. You read it, edit it if you want, and commit.

### Can my code stay on my machine?

Yes, if you use Ollama on the same machine. With any other provider, the staged changes go to that provider's endpoint.

### What does model usage cost?

It depends on the provider, the model and the size of the diff. The provider bills you directly, and AICommit adds nothing on top.

### Which IDE versions work?

JetBrains IDEs from 2022.3, RustRover from 2024.1, and Android Studio from Giraffe.

## Pages

- [AI commit messages for IntelliJ](https://aicommit.app/ai-commit-message-intellij)
- [DeepSeek](https://aicommit.app/deepseek)
- [Ollama](https://aicommit.app/ollama)
- [Capabilities](https://aicommit.app/capabilities)
- [Changelog](https://aicommit.app/changelog)
- [Blog](https://aicommit.app/blog)
- [Making AICommit faster, and how we measured it](https://aicommit.app/blog/making-aicommit-faster)

## Links

- Homepage: https://aicommit.app/
- Marketplace: https://plugins.jetbrains.com/plugin/21289-aicommit/
- Community and support: https://github.com/AICommitApp/community/
- LLM summary: https://aicommit.app/llms.txt
- Full agent context: https://aicommit.app/llms-full.txt
