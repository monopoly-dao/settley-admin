# Article System Changes - Frontend Requirements

**Date**: 2025-04-03  
**Related Backend Changes**: Article schema enhanced with SEO and metadata fields; pagination fixed.

---

## Summary of Backend Changes

The article API has been updated to support additional fields for SEO, author attribution, and content organization:

### New Fields Added to Article Model
- `metaDescription` (String) - SEO meta description (optional)
- `author` (String) - Author display name, e.g., "Mira, Cofounder & CGG, Settley" (optional)
- `excerpt` (String) - Short 1-2 line summary for listing cards (optional)
- `tags` (Array of Strings) - Taxonomy for internal linking clusters, e.g., ["tokenized-real-estate", "property-investment", "uk-regulation"] (optional)

### Fixed Issues
- **Pagination**: Now correctly returns newest articles first (`sort({ createdAt: -1 })`)
- **Default page size**: Changed from 1 to 12 articles per page (configurable via `limit` query param)

---

## API Endpoints Affected

### `GET /articles` (List)
- Now returns articles sorted by `createdAt` descending (newest first)
- Response includes new fields: `metaDescription`, `author`, `excerpt`, `tags`
- Pagination works correctly; new articles appear on page 1

### `GET /articles/:slug` (Detail)
- Returns full article with all new fields

### `POST /articles/create` (Create)
- Accepts JSON body or multipart/form-data with optional fields:
  ```json
  {
    "title": "Article Title",
    "content": "Full content...",
    "status": "published" | "draft",
    "metaDescription": "SEO description...",
    "author": "Mira, Cofounder & CGG, Settley",
    "excerpt": "Short summary for cards...",
    "tags": ["topic1", "topic2"]
  }
  ```
- `tags` should be sent as an array of strings

### `PUT /articles/update/:slug` (Update)
- Accepts same fields as create (all optional except title/content/status which can be nullish to keep existing)

---

## Frontend Implementation Requirements

### For Admin/CMS Panel (User App)

#### 1. Article Editor Form
Add input fields:
- **Meta Description**: Textarea (max ~160 chars recommended). Label: "Meta Description (SEO)"
- **Author**: Text input. Label: "Author"
- **Excerpt**: Textarea (1-2 lines). Label: "Excerpt (short summary for listing cards)"
- **Tags**: Multi-select or tag input. Tag suggestions could be fetched from existing tags. Label: "Tags"

#### 2. Article Listing Page
- Display excerpt in card/list view instead of or alongside truncated content
- Show tags on each article card (badges or links)
- Show author name on card or detail page
- Pagination should now work correctly (next/prev pages show different articles)

#### 3. Article Detail Page
- Display author prominently (byline)
- Render tags as badges/links for topic clustering
- Include meta description in page `<meta name="description">` (SEO)

---

### For Public-Facing App (App/Website)

#### 1. Articles Listing Page
- Cards should show:
  - Title
  - Excerpt (preferred) OR first ~100 chars of content if excerpt missing
  - Author name (smaller text)
  - Date (already exists)
  - Tags as clickable badges
- Pagination: clicking page 2+ loads correct next batch (now fixed on backend)

#### 2. Article Detail Page
- Author byline (structured data for SEO may be needed - see note below)
- Tags section at bottom or sidebar with links to same-tag articles
- Meta description in HTML head

#### 3. Internal Link Clustering
- "Related articles" section based on shared tags (optional but recommended)
- Tag pages: `/tags/tokenized-real-estate` listing all articles with that tag (if implemented)

---

## Structured Data Note (E-E-A-T)

The frontend may need to add **JSON-LD** structured data for author to satisfy Google's E-E-A-T requirements. Example:

```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "author": {
    "@type": "Person",
    "name": "Mira, Cofounder & CGG, Settley"
  }
}
```

Since `author` is stored as plain text, the frontend should output it as shown above. If additional author fields (job title, company separate) are needed later, the backend can be extended.

---

## Migration Notes

Existing articles will have these new fields empty/null. Frontend should handle missing values gracefully:
- If `excerpt` is empty, fallback to first 150 characters of `content` (can be done on frontend)
- If `author` is empty, show "Settley Team" or similar default
- If `tags` is empty, hide tag UI

---

## Testing Checklist

Frontend should verify:
- [ ] Create article with all new fields succeeds (200 OK)
- [ ] Update article with partial new fields works (doesn't overwrite with null)
- [ ] Article listing shows excerpt and tags
- [ ] Pagination navigates to different articles on each page
- [ ] Article detail shows author and tags
- [ ] Meta description appears in page source HTML

---

## Questions?

Refer to backend API contract at `src/routes/articles.ts` or contact the backend team.
