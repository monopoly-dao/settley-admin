# Article Slug Migration Guide

**Date**: 2026-04-03  
**Change**: Switch from article IDs to slugs for article endpoints  
**Impact**: Both admin and regular user frontend applications

---

## Overview

The backend has been updated to use URL-friendly slugs instead of MongoDB ObjectIds for article retrieval. All article URLs will now look like:

- **Old**: `/articles/60d21b4667d0d8992e610c85` (ID)
- **New**: `/articles/how-to-get-started-with-real-estate-investing` (slug)

---

## Backend Changes

### API Endpoints

All article endpoints now use `slug` instead of `id`:

| Endpoint | Old Format | New Format |
|----------|------------|------------|
| GET article | `GET /articles/:id` | `GET /articles/:slug` |
| Update article | `PUT /articles/update/:id` | `PUT /articles/update/:slug` |
| Delete article | `DELETE /articles/delete/:id` | `DELETE /articles/delete/:slug` |
| Create comment | `POST /articles/:id/comments` | `POST /articles/:slug/comments` |
| Delete comment | `DELETE /articles/:id/comments/:commentId` | `DELETE /articles/:slug/comments/:commentId` |
| List articles | `GET /articles?page=1&limit=10` | **No change** |

### Response Format

Article objects now include a `slug` field:

```json
{
  "status": 200,
  "message": "Article successfully retrieved",
  "data": {
    "_id": "60d21b4667d0d8992e610c85",
    "title": "How to Get Started with Real Estate Investing",
    "slug": "how-to-get-started-with-real-estate-investing",
    "content": "...",
    "status": "published",
    "coverImage": "https://...",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z",
    "comments": [...]
  }
}
```

---

## Required Frontend Changes

### 1. Regular User App (Client-facing)

#### Article Links & Navigation
- **All article links** should now use the `slug` field instead of `_id`
- Update any hardcoded article URLs in:
  - Navigation menus
  - Article cards/links
  - Newsletter/email templates
  - Social sharing links

**Example:**
```javascript
// BEFORE
const articleUrl = `/articles/${article._id}`;

// AFTER
const articleUrl = `/articles/${article.slug}`;
```

#### Article Page (Dynamic Routing)
Update your article page/component to read the slug from the route params:

```javascript
// React Router, Vue Router, or similar
const { slug } = useParams(); // or route.params.slug

// Fetch article using slug:
const response = await fetch(`/api/articles/${slug}`);
```

#### Article Cards/Grid
If displaying article previews, ensure you're storing/using the `slug` field:

```javascript
// When mapping articles:
articles.map(article => ({
  ...article,
  link: `/articles/${article.slug}`, // Use slug, not _id
  shareUrl: `https://yourdomain.com/articles/${article.slug}`
}))
```

#### Comments Section
Comment forms should now post to `/articles/:slug/comments`:

```javascript
// POST comment
await fetch(`/api/articles/${slug}/comments`, {
  method: 'POST',
  body: JSON.stringify({
    content: commentText,
    userFirebaseId: userId,
    author: userName
  })
});
```

---

### 2. Admin App (CMS/Admin Panel)

#### Article Management Pages
- **Article List**: Display slug in table (optional but helpful for debugging)
- **Article Editor**: No UI changes needed; slug is auto-generated from title
- **Article Preview/View**: Update links to use slug

#### CRUD Operations

**Fetch Single Article:**
```javascript
// Use slug from URL/state instead of ID
const slug = articleSlugFromRouteOrState;
const response = await fetch(`/api/articles/${slug}`);
```

**Update Article:**
```javascript
// PUT to /api/articles/update/:slug
await fetch(`/api/articles/update/${slug}`, {
  method: 'PUT',
  body: formData
});
```

**Delete Article:**
```javascript
// DELETE to /api/articles/delete/:slug
await fetch(`/api/articles/delete/${slug}`, {
  method: 'DELETE'
});
```

**Create Article:**
```javascript
// POST to /api/articles/create (slug auto-generated)
const formData = new FormData();
formData.append('title', title);
formData.append('content', content);
formData.append('status', status);
// cover image if any

const response = await fetch(`/api/articles/create`, {
  method: 'POST',
  body: formData
});

// Response will include the generated slug
const { slug } = await response.json();
// Store slug for future edits/links
```

#### Comment Moderation
- Comments are still referenced by article slug in URLs
- Fetching comments for an article uses the slug route

---

## Testing Checklist

### Regular User App
- [ ] Article listing pages (links navigate correctly)
- [ ] Article detail page (loads correctly with slug URL)
- [ ] Comment submission (works with slug-based endpoint)
- [ ] Comment deletion (works with slug-based endpoint)
- [ ] Social sharing URLs (use slug)
- [ ] Browser history/back navigation (works with slug URLs)

### Admin App
- [ ] Article list displays correctly
- [ ] Create new article (slug auto-generated in response)
- [ ] Edit existing article (uses slug in PUT request)
- [ ] Delete article (uses slug in DELETE request)
- [ ] View article preview (slug-based URL)
- [ ] Comment moderation (slug-based endpoints)

---

## Migration Timeline

1. **Backend Deploy** (已完成):
   - Schema changes
   - Route changes
   - Migration script executed

2. **Frontend Deploy** (Next):
   - Update all article links to use `slug`
   - Deploy admin app changes
   - Deploy user app changes

3. **Post-Deploy**:
   - Monitor 404 errors for any missed links
   - Set up 301 redirects from `/articles/:id` to `/articles/:slug` (optional, backend can add)
   - Update search engine indexing with new URLs

---

## Notes & Considerations

### Slug Generation Rules
- Slugs are automatically generated from the article title
- They are lowercase, URL-safe (alphanumeric + hyphens)
- Spaces become hyphens: `"My Article"` → `"my-article"`
- Special characters are removed
- Duplicate slugs get a numeric suffix: `"my-article"`, `"my-article-2"`, `"my-article-3"`

### Slug Updates
- **When creating**: Slug is generated from the title
- **When updating**: 
  - If the title changes, the slug **will be regenerated** to match the new title
  - This means the article URL will change
  - Consider implementing 301 redirects if title changes are common

### Database Index
Ensure the unique index on the `slug` field exists in MongoDB:
```javascript
db.articles.createIndex({ slug: 1 }, { unique: true })
```

---

## Questions?

Contact the backend team if you encounter:
- 404 errors on article pages (slug mismatch)
- 400 errors when creating/updating articles
- Comment submission failures

---

## Appendix: API Examples

### GET Article by Slug
```http
GET /api/articles/how-to-invest-in-real-estate
Response: 200 OK
{
  "status": 200,
  "message": "Article successfully retrieved",
  "data": { /* article object with slug field */ }
}
```

### Update Article by Slug
```http
PUT /api/articles/update/how-to-invest-in-real-estate
Content-Type: multipart/form-data

{
  "title": "Updated Title",
  "content": "Updated content...",
  "status": "published"
}
```

### Delete Article by Slug
```http
DELETE /api/articles/delete/how-to-invest-in-real-estate
```

### Create Comment (with slug)
```http
POST /api/articles/how-to-invest-in-real-estate/comments
Content-Type: application/json

{
  "content": "Great article!",
  "userFirebaseId": "firebase-uid-123",
  "author": "John Doe"
}
```
