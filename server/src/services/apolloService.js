import axios from 'axios';

const APOLLO_BASE_URL = 'https://api.apollo.io/api/v1';

export const searchApolloContacts = async ({ criteria, maxResults = 300 }) => {
  const apiKey = process.env.APOLLO_API_KEY;
  if (!apiKey) {
    throw new Error('APOLLO_API_KEY is required.');
  }

  const perPage = 100;
  const maxPages = Math.ceil(maxResults / perPage);
  const contacts = [];

  for (let page = 1; page <= maxPages; page += 1) {
    const payload = {
      q_keywords: criteria.keywords,
      person_titles: criteria.titles || [],
      person_locations: criteria.locations || [],
      page,
      per_page: perPage
    };

    const response = await axios.post(`${APOLLO_BASE_URL}/mixed_people/search`, payload, {
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey
      }
    });

    const people = response.data?.people || response.data?.contacts || [];
    if (!people.length) {
      break;
    }

    contacts.push(...people);

    if (contacts.length >= maxResults) {
      break;
    }
  }

  return contacts.slice(0, maxResults);
};
