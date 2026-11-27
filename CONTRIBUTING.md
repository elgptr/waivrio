# Contributing to Waivrio

Contributions that expand verified Master's programs, free-waiver scholarships, or improve offline CV skill taxonomy are warmly welcomed!

## Adding a Master's Program

1. Open `scripts/curated-global.mjs`.
2. Add a new object to `CURATED_PROGRAMS` using an existing item as a template:
   - Use an official university or government scholarship URL (`https://...`).
   - Use canonical skill IDs from `src/lib/taxonomy.ts`.
   - Provide accurate `ieltsMin`, `toeflMin`, `durationMonths`, and `fundingType` (`free_tuition`, `full_waiver`, `partial_waiver`, or `paid`).
3. Run the sync & build checks:

```bash
npm run sync:data
npm run build
```

4. Submit a Pull Request describing the program and source link.
