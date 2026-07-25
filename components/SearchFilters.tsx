type University = { slug: string; name: string };

export function SearchFilters({
  universities,
  values,
}: {
  universities: University[];
  values: {
    q?: string;
    university?: string;
    condition?: string;
    minPrice?: string;
    maxPrice?: string;
  };
}) {
  return (
    <form
      method="get"
      action="/listings"
      className="grid grid-cols-1 gap-3 rounded-lg border border-brand-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5"
    >
      <input
        type="text"
        name="q"
        placeholder="Search by title..."
        defaultValue={values.q}
        className="rounded-md border border-brand-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none lg:col-span-2"
      />

      <select
        name="university"
        defaultValue={values.university ?? ""}
        className="rounded-md border border-brand-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
      >
        <option value="">All universities</option>
        {universities.map((u) => (
          <option key={u.slug} value={u.slug}>
            {u.name}
          </option>
        ))}
      </select>

      <select
        name="condition"
        defaultValue={values.condition ?? ""}
        className="rounded-md border border-brand-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
      >
        <option value="">Any condition</option>
        <option value="new">New</option>
        <option value="used">Used</option>
        <option value="worn_out">Worn out</option>
      </select>

      <div className="flex gap-2">
        <input
          type="number"
          name="minPrice"
          placeholder="Min €"
          min={0}
          defaultValue={values.minPrice}
          className="w-1/2 rounded-md border border-brand-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
        <input
          type="number"
          name="maxPrice"
          placeholder="Max €"
          min={0}
          defaultValue={values.maxPrice}
          className="w-1/2 rounded-md border border-brand-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        className="rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-brand-50 hover:bg-brand-800 lg:col-span-5"
      >
        Search
      </button>
    </form>
  );
}
