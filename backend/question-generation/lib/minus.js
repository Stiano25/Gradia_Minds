// Questions and explanations show a real minus sign. Display only: answers and sums are worked before this.
export const minus = (s) => s
  .replace(/(^|[\s(\/,:])-(?=[\d(])/g, '$1−')
  .replace(/(\s)-(?=[\s.,]|$)/g, '$1−');

export const realMinus = (mod) => ({
  ...mod,
  templates: mod.templates.map((t) => ({
    ...t,
    build: (params) => {
      const q = t.build(params);
      return {
        ...q,
        ...(q.stem ? { stem: minus(q.stem) } : {}),
        parts: q.parts.map((p) => ({
          ...p,
          prompt: minus(p.prompt),
          ...(p.why ? { why: Object.fromEntries(Object.entries(p.why).map(([k, v]) => [k, minus(v)])) } : {}),
        })),
      };
    },
  })),
});
