import axios from 'axios';
import { RawArticle } from '../types';
import { config } from '../config';
import { getSetting } from '../db';

export class ExaService {
    private baseUrl = 'https://api.exa.ai/search';

    constructor() {
    }

    async fetchLatest(query: string = 'LLM "new model" OR "release" OR "benchmark"', lookbackMinutes: number = 15): Promise<RawArticle[]> {
        const apiKey = getSetting('exa_api_key') || config.exaApiKey;

        if (!apiKey) {
            console.warn('Exa API Key missing, skipping fetch.');
            return [];
        }

        // Calculate start date (now - lookbackMinutes)
        const startDate = new Date(Date.now() - lookbackMinutes * 60 * 1000).toISOString();

        try {
            console.log(`Fetching Exa (Twitter) with query: ${query}`);
            const response = await axios.post(
                this.baseUrl,
                {
                    query: query,
                    useAutoprompt: true, // Let Exa optimize the query
                    numResults: 10,
                    includeDomains: ['twitter.com', 'x.com'],
                    startPublishedDate: startDate,
                    type: 'keyword' // Use keyword search for specific terms
                },
                {
                    headers: {
                        'x-api-key': apiKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const results = response.data?.results || [];

            return results.map((item: any) => ({
                source: 'exa',
                externalId: item.id || item.url, // Exa might not verify ID, use URL as fallback
                title: item.title || 'Twitter Post',
                content: item.text || '', // Exa returns snippet/text
                url: item.url,
                publishedAt: new Date(item.publishedDate || Date.now()), // Exa usually returns publishedDate
                author: item.author || 'Unknown'
            }));

        } catch (error: any) {
            console.error('Error fetching from Exa.ai:', error.response?.data || error.message || String(error));
            if (error.response) {
                console.error('Exa API Status:', error.response.status);
                console.error('Exa API Response:', JSON.stringify(error.response.data, null, 2));
            }
            return []; // Return empty on failure to keep app running
        }
    }
}
