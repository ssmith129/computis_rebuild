/**
 * Bans raw Tailwind palette literals (bg-blue-600, text-gray-800, …) in
 * application code, so the token system in client/global.css is a constraint
 * rather than documentation.
 *
 * Scope: client/components/** and client/pages/**, excluding
 * client/components/ui/** (vendored shadcn primitives).
 *
 * This rule exists to stop NEW literals accruing. The existing baseline is
 * recorded in eslint-baseline.json and swept in a later phase.
 */
const PALETTE =
  /\b(bg|text|border|ring|from|to|via|divide|outline|decoration|shadow|accent|caret|fill|stroke|placeholder)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|[1-9]00|950)\b/g;

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow raw Tailwind palette color utilities; use design tokens instead.",
    },
    schema: [],
    messages: {
      rawPalette:
        'Raw Tailwind palette class "{{ match }}". Use a design token from client/global.css (e.g. bg-primary, text-error-text, border-border).',
    },
  },
  create(context) {
    function check(node, raw) {
      if (typeof raw !== "string") return;
      PALETTE.lastIndex = 0;
      const seen = new Set();
      let match;
      while ((match = PALETTE.exec(raw)) !== null) {
        if (seen.has(match[0])) continue;
        seen.add(match[0]);
        context.report({
          node,
          messageId: "rawPalette",
          data: { match: match[0] },
        });
      }
    }

    return {
      Literal(node) {
        check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value?.raw);
      },
      JSXText(node) {
        // Class names never live in JSX text; skip deliberately.
        void node;
      },
    };
  },
};
