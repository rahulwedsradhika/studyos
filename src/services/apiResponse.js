export async function readApiResponse(response) {
  try {
    const data = await response.json();
    if (!data || typeof data !== 'object') throw Error('Invalid API payload');
    return data;
  } catch {
    const statusInfo = response?.status ? ` (HTTP ${response.status})` : '';
    const error = new Error(`Unable to reach the server right now${statusInfo}. Please try again.`);
    error.status = response?.status;
    error.code = 'INVALID_API_RESPONSE';
    throw error;
  }
}
