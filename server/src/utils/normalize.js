const normalizeLinkedIn = (url = '') => {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  const withProtocol = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    parsed.protocol = 'https:';
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString().replace(/\/$/, '').toLowerCase();
  } catch {
    return '';
  }
};

const normalizeEmail = (email = '') => email.trim().toLowerCase();

export const normalizeProspect = (record) => {
  const email = normalizeEmail(record.email || record.primary_email || '');
  const linkedinUrl = normalizeLinkedIn(
    record.linkedin_url || record.linkedin_url_clean || record.linkedin || ''
  );

  return {
    id: record.id || '',
    firstName: record.first_name || record.firstName || '',
    lastName: record.last_name || record.lastName || '',
    fullName:
      record.name ||
      [record.first_name || record.firstName || '', record.last_name || record.lastName || '']
        .join(' ')
        .trim(),
    title: record.title || '',
    organization: record.organization?.name || record.company || '',
    email,
    linkedinUrl,
    city: record.city || '',
    state: record.state || '',
    country: record.country || ''
  };
};

export const dedupeAndFilterEligible = (records) => {
  const seen = new Set();
  const normalized = [];

  for (const record of records) {
    const cleaned = normalizeProspect(record);
    const hasContactMethod = Boolean(cleaned.email || cleaned.linkedinUrl);

    if (!hasContactMethod) {
      continue;
    }

    const dedupeKey = cleaned.email || cleaned.linkedinUrl || cleaned.id;

    if (!dedupeKey || seen.has(dedupeKey)) {
      continue;
    }

    seen.add(dedupeKey);
    normalized.push(cleaned);
  }

  return normalized;
};
