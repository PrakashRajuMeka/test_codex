import axios from 'axios';

const AFFINITY_BASE_URL = 'https://api.affinity.co';

const affinityClient = () => {
  const token = process.env.AFFINITY_API_KEY;
  if (!token) {
    throw new Error('AFFINITY_API_KEY is required.');
  }

  return axios.create({
    baseURL: AFFINITY_BASE_URL,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
};

const upsertPerson = async (client, prospect) => {
  const payload = {
    first_name: prospect.firstName,
    last_name: prospect.lastName,
    email_addresses: prospect.email ? [prospect.email] : [],
    linkedin_url: prospect.linkedinUrl || undefined
  };

  const response = await client.post('/persons', payload);
  return response.data;
};

export const pushContactsToAffinityList = async (prospects) => {
  const fixedListId = process.env.AFFINITY_LIST_ID;
  if (!fixedListId) {
    throw new Error('AFFINITY_LIST_ID is required.');
  }

  const client = affinityClient();
  let pushed = 0;

  for (const prospect of prospects) {
    const person = await upsertPerson(client, prospect);

    await client.post(`/lists/${fixedListId}/list-entries`, {
      entity_id: person.id,
      entity_type: 'person'
    });

    pushed += 1;
  }

  return { pushed, listId: fixedListId };
};
