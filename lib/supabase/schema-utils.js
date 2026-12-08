/**
 * Build a normalized project write payload supporting both schema variants
 */
export function buildProjectPayload(rawPayload, { isPatch = false } = {}) {
  const payload = {};

  if (!isPatch || 'title' in rawPayload) {
    payload.title = rawPayload.title || 'Untitled Project';
  }

  if (!isPatch || 'slug' in rawPayload || 'title' in rawPayload) {
    const baseTitle = rawPayload.title || 'project';
    payload.slug =
      rawPayload.slug ||
      baseTitle
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') ||
      `project-${Date.now()}`;
  }

  if (!isPatch || 'work_type' in rawPayload) {
    payload.work_type = rawPayload.work_type || 'Professional Works';
  }
  if (!isPatch || 'category' in rawPayload) {
    payload.category = rawPayload.category || 'General';
  }

  const yearValue = rawPayload.project_year ?? rawPayload.year;
  if (!isPatch || yearValue !== undefined) {
    const val = yearValue || '2026';
    payload.project_year = val;
    payload.year = val;
  }

  const clientValue = rawPayload.client_name ?? rawPayload.client;
  if (!isPatch || clientValue !== undefined) {
    const val = clientValue || '';
    payload.client_name = val;
    payload.client = val;
  }

  const shortDesc = rawPayload.short_description ?? rawPayload.description;
  if (!isPatch || shortDesc !== undefined) {
    const val = shortDesc || '';
    payload.short_description = val;
    payload.description = val;
  }

  const fullDesc = rawPayload.full_description ?? rawPayload.full_content;
  if (!isPatch || fullDesc !== undefined) {
    const val = fullDesc || '';
    payload.full_description = val;
    payload.full_content = val;
  }

  const imageUrl = rawPayload.cover_image_url ?? rawPayload.image_url;
  if (!isPatch || imageUrl !== undefined) {
    const val = imageUrl || '';
    payload.cover_image_url = val;
    payload.image_url = val;
  }

  if (!isPatch || 'behance_url' in rawPayload) {
    payload.behance_url = rawPayload.behance_url || '';
  }
  if (!isPatch || 'video_url' in rawPayload) {
    payload.video_url = rawPayload.video_url || '';
  }
  if (!isPatch || 'sort_order' in rawPayload) {
    payload.sort_order = parseInt(rawPayload.sort_order, 10) || 1;
  }
  if (!isPatch || 'is_published' in rawPayload) {
    payload.is_published = rawPayload.is_published ?? true;
  }
  if (!isPatch || 'is_featured' in rawPayload) {
    payload.is_featured = rawPayload.is_featured ?? true;
  }

  if (isPatch) {
    payload.updated_at = new Date().toISOString();
  }

  return payload;
}

/**
 * Build a normalized journal write payload supporting cover_image / cover_image_url
 */
export function buildJournalPayload(rawPayload, { isPatch = false } = {}) {
  const payload = {};

  if (!isPatch || 'title' in rawPayload) {
    payload.title = rawPayload.title || 'Untitled Entry';
  }
  if (!isPatch || 'slug' in rawPayload || ('title' in rawPayload && !isPatch)) {
    const baseTitle = rawPayload.title || 'essay';
    payload.slug =
      rawPayload.slug ||
      baseTitle
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') ||
      `essay-${Date.now()}`;
  }
  if (!isPatch || 'category' in rawPayload) {
    payload.category = rawPayload.category || 'Art Journal';
  }
  if (!isPatch || 'status' in rawPayload) {
    payload.status = rawPayload.status || 'draft';
  }
  if (!isPatch || 'excerpt' in rawPayload) {
    payload.excerpt = rawPayload.excerpt || '';
  }
  if (!isPatch || 'content' in rawPayload) {
    payload.content = rawPayload.content || '';
  }

  const coverUrl = rawPayload.cover_image ?? rawPayload.cover_image_url;
  if (!isPatch || coverUrl !== undefined) {
    const val = coverUrl || '';
    payload.cover_image = val;
    payload.cover_image_url = val;
  }

  if (!isPatch || 'is_featured' in rawPayload) {
    payload.is_featured = rawPayload.is_featured ?? false;
  }

  if (rawPayload.status === 'published' && !rawPayload.published_at) {
    payload.published_at = new Date().toISOString();
  } else if ('published_at' in rawPayload) {
    payload.published_at = rawPayload.published_at;
  }

  if (isPatch) {
    payload.updated_at = new Date().toISOString();
  }

  return payload;
}

/**
 * Execute an insert or update against Supabase, stripping any unknown alias columns automatically
 */
export async function executeWithSchemaFallback(
  db,
  table,
  rawPayload,
  { matchColumn = null, matchValue = null, upsertOnConflict = null } = {}
) {
  const cleanPayload = { ...rawPayload };

  const runMutation = async () => {
    let query;
    if (upsertOnConflict) {
      query = db.from(table).upsert([cleanPayload], { onConflict: upsertOnConflict });
    } else if (matchColumn && matchValue !== null) {
      query = db.from(table).update(cleanPayload).eq(matchColumn, matchValue);
    } else {
      query = db.from(table).insert([cleanPayload]);
    }
    return query.select().single();
  };

  let { data, error } = await runMutation();

  while (error && error.message && error.message.includes('Could not find the')) {
    const match = error.message.match(/Could not find the '([^']+)' column/);
    if (!match || !match[1] || !(match[1] in cleanPayload)) {
      break;
    }
    const missingCol = match[1];
    delete cleanPayload[missingCol];
    const retryRes = await runMutation();
    data = retryRes.data;
    error = retryRes.error;
  }

  return { data, error };
}
