import dotenv from 'dotenv';
dotenv.config();

export const config = {
    exaApiKey: process.env.EXA_API_KEY || '',
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    openaiBaseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    llmModel: process.env.LLM_MODEL || 'gpt-4o-mini',
    dbPath: 'news_monitor.db',
    schedulerIntervalMinutes: 5,
};

if (!config.exaApiKey) {
    console.warn('WARNING: EXA_API_KEY is missing in .env');
}
if (!config.openaiApiKey) {
    console.warn('WARNING: OPENAI_API_KEY is missing in .env');
}
