# Story Books: Folder Structure & Automated PDF Publishing

This folder (`books/stories/`) holds the source files for all story books shown on **গল্পসল্প / Story books** (`#/stories`).

## 1. Class & Category Folder Structure

Books added from PDFs are organized by class and category:

```text
books/stories/
├── c0/                      # Pre-School
│   ├── categories.txt       # Editable list of categories for Pre-School
│   ├── aesop/
│   │   └── c0-aesop-part-1/ # Book folder (id = folder name)
│   ├── bedtime/
│   └── ...
├── c1/                      # Class 1
│   ├── categories.txt
│   └── aesop/
│       └── c1-aesop-part-2/
├── c2/ ... c5/              # Classes 2 to 5
```

### Managing Categories (`categories.txt`)

Each class folder (`c0` through `c5`) has a `categories.txt` file listing one category ID per line (lines starting with `#` are ignored).
- For any built-in category ID (like `aesop`, `funny`, `folk`), just write the ID (e.g. `funny`).
- For a **brand-new category ID** that is not one of the built-in 19, you can write `id | বাংলা নাম | English Name` (for example: `comics | কমিক্স | Comics`) or just the `id`—`npm run story:publish` automatically syncs it into `src/content/stories/categories.generated.json` with a cover color.

---

## 2. How to Publish a PDF Book (Single Master Script)

You can publish any PDF in **one command** using `npm run story:publish`:

### Option A: Drop a PDF into a Category Folder
1. Create a folder under the class & category:
   `books/stories/c0/aesop/my-new-fable/`
   *(Folder name becomes the book ID: lowercase letters, digits, and dashes only.)*
2. Put your PDF inside that folder (e.g. `source.pdf`).
3. **Cover image (optional)**:
   - Put `cover.webp`, `cover.jpg`, or `cover.png` inside the same folder to use a custom cover.
   - If no image is provided, the site's default themed cover (or page 1 when `coverPage: 1` is set in `book.json`) is used automatically.
4. **Run the master script from the project root directory** (the root folder containing `package.json`, i.e. `/Volumes/NSR/Inaya/kids-interactive-learning`):
   ```bash
   npm run story:publish
   ```
   This automatically creates `book.json` (if missing) for **newly added / unbuilt** books, converts the PDF pages into WebP images under `public/stories/<id>/`, generates `src/content/stories/books/<id>.json` and `<id>.meta.json`, updates `CREDITS.md`, and runs `npm run story:check`. Already-built books are skipped automatically unless you pass `--all` or `--force`.

### Option B: Publish Directly from Any PDF Path via CLI
Run this command from the **project root directory** (where `package.json` is located):
```bash
npm run story:publish -- \
  --pdf=books/stories/Aeshop-bangla-book.pdf \
  --class=0 \
  --category=aesop \
  --id=c0-aesop-part-1 \
  --title-bn="ঈশপের গল্প (পর্ব ১)" \
  --title-en="Aesop's Fable Part 1" \
  --pages=1-30
```
- `--pages=1-2,31-60`: supports multiple page ranges (for example, keeping the original cover + table of contents from pages 1–2 before pages 31–60).
- `--cover=path/to/image.jpg`: optional custom cover image.
- `--site-cover`: use the site theme's generated vector cover instead of PDF page 1.
- `--force`: re-render WebP images even if they already exist.

---

## 3. Manual Checks
- Rebuild a specific book: `npm run story:build -- --only=<book-id> --force`
- Validate all built books & wishlists: `npm run story:check`
- Run catalogue tests: `npx vitest run src/content/stories/catalogue.test.ts`
