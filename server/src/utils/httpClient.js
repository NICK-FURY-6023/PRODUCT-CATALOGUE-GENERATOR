import axios from 'axios';
import config from '../config/env.js';

const client = axios.create({
  baseURL: config.jaquarBaseUrl,
  timeout: config.jaquarHttpTimeoutMs,
  headers: {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-IN,en;q=0.9',
    AcceptEncoding: 'identity',
  },
});

export const jaquarClient = client;

export async function fetchOfficialPage(path, { timeoutMs = config.jaquarHttpTimeoutMs } = {}) {
  const { data } = await client.get(path, { timeout: timeoutMs });
  return data;
}

export default client;
