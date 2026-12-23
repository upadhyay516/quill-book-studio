<p align="center">
  <a href="https://quill-book-studio.vercel.app/studio.html"><img src="dist/share.jpg" width="100%" alt="Quill · Book writing studio"></a>
</p>

<h1 align="center">Quill Book Studio</h1>
<p align="center"><strong>Plan a book, write with your sources open, and take the manuscript with you.</strong></p>
<p align="center">
  <a href="https://quill-book-studio.vercel.app/studio.html"><b>Open the editor ↗</b></a> &nbsp; · &nbsp;
  <a href="#run-locally">Run locally</a> &nbsp; · &nbsp;
  <a href="#bring-your-own-model">Connect Ollama</a> &nbsp; · &nbsp;
  <a href="docs/DEPLOYMENT.md">Self-host</a>
</p>
<p align="center">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-c4a16a?style=flat-square"></a>
  <img alt="Node 24" src="https://img.shields.io/badge/Node.js-24-213e40?style=flat-square">
  <img alt="Local first" src="https://img.shields.io/badge/storage-local_first-1d304b?style=flat-square">
  <img alt="EPUB export" src="https://img.shields.io/badge/export-EPUB-84593f?style=flat-square">
</p>

Quill is a browser workspace for long manuscripts. Each book keeps its own outline, chapters, voice sample, notes and research. Start writing without an account or a paid AI key. Connect a model when you want another pass on a scene or an argument.

## Try a chapter

Imagine a mystery in which the lighthouse goes dark at midnight. The keeper insists she saw the last ferry leave at 12:15.

1. **Outline** two chapters, *The Crossing* and *The Keeper*. Draft the first scene in the editor.
2. **Chat → Memory** records the time of the outage. Add a paragraph of your own writing as a voice sample.
3. **Research** holds the ferry timetable. Add a passage with a page number or import a TXT or Markdown file up to 300 KB.
4. **Writing tools** lets you choose a role. With a model connected, try this prompt.

   > Compare the keeper’s account with the timetable. Quote the lines that conflict, list what we still don’t know, and leave the ending unresolved.

5. **Export** a JSON backup before revising. Make an EPUB when you want to read away from the editor.

Quill ranks passages by shared words. A matching passage can contradict a claim. Check every quotation, date and source marker against the original.

## Inside the studio

| Tool | What it does |
| --- | --- |
| Book library | Switch between projects, import text and restore a book from JSON. |
| Chapter editor | Format prose with Tiptap, review suggestions and return to snapshots. |
| Writing roles | Choose among eight instructions for the selected model. Each role changes the task given to that model. |
| Draft book | With Ollama, work through empty chapters in outline order. Existing prose is skipped. Stop midway to review. |
| Cover and export | Download cover artwork separately. Export EPUB, plain text or a book backup, or download a PDF directly in your browser. |
| Optional cloud copy | Save explicitly from Account. Version checks flag competing changes before an update. |

> [!IMPORTANT]
> Local books belong to the current browser profile and site address. Clearing site data can erase them. Signing out leaves local copies on the device. Save a JSON backup before switching browsers or domains. Cloud copies omit snapshots and cover artwork.

## Run locally

Use Node.js 24, npm and Python 3. The static editor works without environment variables.

```sh
git clone https://github.com/upadhyay516/quill-book-studio.git
cd quill-book-studio
npm ci --ignore-scripts
npm test
npm run build
python -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open [the local editor](http://127.0.0.1:4173/studio.html). Use `python3` or `py` if needed. Rebuild after editing the JavaScript entry point. A static server can return 404 for the optional API configuration request. Use [the deployment guide](docs/DEPLOYMENT.md) to run the API and connect services.

## Plan and draft a book with Ollama

1. Connect your model and choose **Chat → Plan & draft**. You can also type “generate the whole book” in Chat to open the planner.
2. For a new book with a blank Introduction, describe the premise, audience, tone and ending. Choose 1–24 chapters and a target of 100–2,200 words each. Set a request size of 400, 700 or 850 words. Quill sends one section at a time.
3. Choose **Outline only** to review the plan, or **Plan & draft book** to continue straight into prose. With an existing outline, **Draft empty chapters** preserves populated chapters.
4. Keep the tab and Ollama open. Speed includes planning and memory work. The time estimate depends on the word target. Actual lengths vary.
5. Stop anytime. Completed chapters are saved locally. Start again with **Draft empty chapters** to retry an unfinished chapter from its beginning.

**Memory** shows the generated summaries, relationships and world details. Edit individual entries or use **Refresh missing** after revising prose. Quill selects recent and relevant earlier notes for each draft. Long chapters may be excerpted for summaries. Verify continuity and sources yourself.

Qwen 3 14B works with the local picker. Skip the optional 7B download if your model is installed. Quill disables thinking on standard Qwen 3 requests and asks for structured JSON for planning and summaries.

## Bring your own model

| Mode | Best fit | Before you start |
| --- | --- | --- |
| Ollama | Longer drafts and chapter continuity | Install a local model that fits your computer. |
| Browser CPU | Short rewrites and single sentences | Qwen 2.5 0.5B needs roughly 815 MB on first load. |
| Browser GPU | On-device suggestions with WebLLM | Requires WebGPU, available graphics memory and a model download. |
| Hosted AI | An operator-managed deployment | Requires server configuration. Reviewed prompts leave the device and provider charges may apply. |

### Ollama on your computer

Install [Ollama](https://ollama.com/download), start it, then download a model. For example, run `ollama pull qwen2.5:7b`. A smaller model may suit a lower-memory machine.

In the local editor, open **Ollama → Find installed models**, choose your model and select **Use model**. If your browser asks for local network access, check the site address before allowing it.

<details>
<summary><strong>Connect the hosted studio to a local Ollama server</strong></summary>

Allowing an origin gives that site access to the local Ollama API while the server runs. Only allow a site you trust. Quit the existing Ollama process first.

On Windows, review [Quill-Ollama.cmd](dist/Quill-Ollama.cmd) before running it. On macOS or Linux, run the following in a terminal.

```sh
OLLAMA_ORIGINS=https://quill-book-studio.vercel.app OLLAMA_HOST=127.0.0.1:11434 OLLAMA_NO_CLOUD=1 ollama serve
```

Open [Quill’s model picker](https://quill-book-studio.vercel.app/studio.html?ollama=1). Close the temporary server when finished. Keep the server on loopback and avoid wildcard origins.

</details>

## How a prompt travels

```mermaid
flowchart TD
  A[Selection and instruction] --> C[Prompt context]
  B[Book memory and relevant excerpts] --> C
  C --> D{Selected engine}
  D --> E[Browser model]
  D --> F[Local Ollama]
  D --> G[Review hosted prompt]
  G --> H[Vercel API and AI Gateway]
```

Context varies by engine and task. Model downloads require a network connection. Local generation runs on your computer. Cloud saves and hosted generation are separate actions.

## Explore the code

| Path | Responsibility |
| --- | --- |
| [studio.js](studio.js) | Editor state, book tools, account UI and manuscript export |
| [ollama.mjs](ollama.mjs) | Streaming generation, excerpt ranking and empty-chapter selection |
| [dist/](dist/) | Handwritten pages, styles, artwork and browser worker. Keep these source files when rebuilding. |
| [build.mjs](build.mjs) | Bundle JavaScript and copy fonts and inference runtimes into dist |
| [api/index.mjs](api/index.mjs) · [schema.sql](schema.sql) | Optional service routes, book ownership, version checks and quotas |
| [tests/](tests/) · [scripts/](scripts/) | Offline checks and optional model smoke tests |

## Contribute

See the [contributor guide](CONTRIBUTING.md) for test commands and a small manual walkthrough. Please use fictional manuscripts in bug reports. Read the [security notes](SECURITY.md) before sharing logs.

Released under the [MIT License](LICENSE) by Yash Upadhyay. Dependencies and downloaded models retain their own terms. See [third-party notices](THIRD_PARTY.md).

## Review a finished manuscript

Open **Insights → Manuscript review**. The report runs in your browser, including on older books. It measures the share of words inside later matching sequences of 20 or more words after folding punctuation and case. Review both occurrences before editing. Quotations, refrains and deliberate callbacks may be intentional. Paraphrases may go undetected.

- **Show repeat** and **Show original** select the relevant text. **Prepare rewrite** sets up an editable request for matches of up to 400 words. Review the boundaries before sending or applying a replacement.
- Enter up to 25 names or terms in **Story checklist**. Exact mentions alone cannot establish whether a plot point is resolved. Chapter bars show word counts. Quoted percentages approximate dialogue using double quotation marks.
- **Copy review prompt** prepares a second editorial pass for another assistant. Review the prompt before sharing it. Export your text separately if you want that assistant to read it. No external service receives the book through this button.

For new drafts, specify a desired ending and checklist under **Plan & draft**. Ollama plans distinct beats before drafting each chapter. Quill checks each proposed section against itself and the manuscript, requesting up to two replacements if a passage repeats. Persistent matches halt drafting before the unfinished chapter is saved. Completed chapters remain available. This adds local inference time.
