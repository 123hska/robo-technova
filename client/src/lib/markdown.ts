// A small, deliberately-simple Markdown -> HTML renderer used to display
// lesson content. We avoid an external dependency, but unlike the previous
// inline implementation this version protects fenced code blocks and inline
// code from being mangled by the heading / paragraph / list rules that run
// over the rest of the text.

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface Placeholder {
  marker: string;
  html: string;
}

function placeholder(index: number, kind: "block" | "inline"): string {
  return `\u0000${kind.toUpperCase()}_PLACEHOLDER_${index}\u0000`;
}

export function renderMarkdown(source: string): string {
  const blockPlaceholders: Placeholder[] = [];
  const inlinePlaceholders: Placeholder[] = [];

  // 1. Pull out fenced code blocks: ``` or ```python etc.
  let text = source.replace(
    /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g,
    (_match, _lang: string, code: string) => {
      const escaped = escapeHtml(code.replace(/\n+$/g, ""));
      const html =
        `<pre class="bg-gray-900 text-gray-100 p-4 rounded-lg my-4 overflow-x-auto">` +
        `<code class="text-sm font-mono whitespace-pre">${escaped}</code></pre>`;
      const marker = placeholder(blockPlaceholders.length, "block");
      blockPlaceholders.push({ marker, html });
      return marker;
    },
  );

  // 2. Pull out inline code: `code`
  text = text.replace(/`([^`\n]+)`/g, (_m, code: string) => {
    const escaped = escapeHtml(code);
    const html = `<code class="bg-gray-100 text-[#122350] px-1.5 py-0.5 rounded text-sm font-mono">${escaped}</code>`;
    const marker = placeholder(inlinePlaceholders.length, "inline");
    inlinePlaceholders.push({ marker, html });
    return marker;
  });

  // 3. Headings (must come before paragraph wrapping). Order matters: long fences first.
  text = text
    .replace(
      /^###### (.*)$/gm,
      '<h6 class="text-base font-semibold text-[#122350] mb-2 mt-4">$1</h6>',
    )
    .replace(
      /^##### (.*)$/gm,
      '<h5 class="text-lg font-semibold text-[#122350] mb-2 mt-4">$1</h5>',
    )
    .replace(
      /^#### (.*)$/gm,
      '<h4 class="text-lg font-semibold text-[#122350] mb-2 mt-4">$1</h4>',
    )
    .replace(
      /^### (.*)$/gm,
      '<h3 class="text-xl font-semibold text-[#122350] mb-3 mt-5">$1</h3>',
    )
    .replace(
      /^## (.*)$/gm,
      '<h2 class="text-2xl font-bold text-[#122350] mb-4 mt-7">$1</h2>',
    )
    .replace(
      /^# (.*)$/gm,
      '<h1 class="text-3xl font-bold text-[#122350] mb-6 mt-8 first:mt-0">$1</h1>',
    );

  // 4. Bold and italic.
  text = text
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em class="italic">$1</em>');

  // 5. Blockquotes (single-line `> ...` consecutive lines combine).
  text = text.replace(
    /^(?:> ?.*(?:\n|$))+/gm,
    (block) => {
      const inner = block
        .split(/\n/)
        .filter((l) => l.length > 0)
        .map((l) => l.replace(/^> ?/, ""))
        .join(" ");
      return (
        `<blockquote class="border-l-4 border-[#FFB419] bg-yellow-50 text-gray-800 px-4 py-2 my-4 rounded">` +
        inner +
        `</blockquote>\n`
      );
    },
  );

  // 6. Lists: convert chunks of consecutive `-` or `*` or `1.` lines into <ul>/<ol>.
  text = text.replace(/(?:^[-*] .+(?:\n|$))+/gm, (block) => {
    const items = block
      .trim()
      .split(/\n/)
      .map((l) => l.replace(/^[-*] /, ""))
      .map((l) => `<li class="mb-1">${l}</li>`)
      .join("");
    return `<ul class="list-disc list-outside ml-6 mb-4 space-y-1">${items}</ul>\n`;
  });

  text = text.replace(/(?:^\d+\. .+(?:\n|$))+/gm, (block) => {
    const items = block
      .trim()
      .split(/\n/)
      .map((l) => l.replace(/^\d+\. /, ""))
      .map((l) => `<li class="mb-1">${l}</li>`)
      .join("");
    return `<ol class="list-decimal list-outside ml-6 mb-4 space-y-1">${items}</ol>\n`;
  });

  // 7. Paragraphs: split on blank lines, wrap chunks that don't already start
  //    with a block-level tag.
  const blocks = text.split(/\n{2,}/);
  text = blocks
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return "";
      // Already a block-level element or placeholder
      if (
        /^<(h\d|ul|ol|pre|blockquote|p|div|table|hr)\b/.test(trimmed) ||
        /^\u0000BLOCK_PLACEHOLDER_/.test(trimmed)
      ) {
        return trimmed;
      }
      // Otherwise wrap it as a paragraph and convert intra-paragraph newlines to <br>.
      const withBreaks = trimmed.replace(/\n/g, "<br>");
      return `<p class="mb-4 text-gray-800 leading-relaxed">${withBreaks}</p>`;
    })
    .join("\n");

  // 8. Restore inline code first (so block restore doesn't re-touch their content),
  //    then code blocks.
  for (const { marker, html } of inlinePlaceholders) {
    text = text.split(marker).join(html);
  }
  for (const { marker, html } of blockPlaceholders) {
    text = text.split(marker).join(html);
  }

  return text;
}
