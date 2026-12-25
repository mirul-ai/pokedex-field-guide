export function filterRoster(
  roster,
  query,
  type = 'all',
  sort = 'number'
) {
  const q = query
    .trim()
    .toLowerCase()
    .replace(/^#/, '');

  return roster
    .filter(
      p =>
        (
          p.name.toLowerCase().includes(q) ||
          (
            q !== '' &&
            /^\d+$/.test(q) &&
            p.id === Number(q)
          )
        ) &&
        (
          type === 'all' ||
          type === 'All' ||
          !p.types ||
          p.types.includes(type.toLowerCase())
        )
    )
    .sort(
      (a, b) =>
        sort === 'name'
          ? a.name.localeCompare(b.name)
          : a.id - b.id
    );
}