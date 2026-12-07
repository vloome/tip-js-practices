// Номер варианта сохраняется из предыдущих практических работ.
export const variant = 4;

export function createInitialFilters() {
  const presets = [
    { completed: "false" },
    { completed: "true" },
    { priority: "high" },
    { priority: "medium" },
    { categoryId: "1" },
    { categoryId: "2" },
    { q: "провер" },
    { completed: "false", priority: "high", categoryId: "2" },
  ];

  const preset = presets[((variant - 1) % 8 + 8) % 8];

  return {
    q: "",
    completed: "",
    priority: "",
    categoryId: "",
    ...preset,
  };
}
