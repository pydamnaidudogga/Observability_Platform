const required = (value: string | undefined, name: string) => {
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
};

export const serverEnv = {
  supabaseServiceRoleKey: required(process.env.SUPABASE_SERVICE_ROLE_KEY, 'SUPABASE_SERVICE_ROLE_KEY'),
  ingestPepper: required(process.env.INGEST_PEPPER, 'INGEST_PEPPER'),
  openAiApiKey: process.env.OPENAI_API_KEY ?? '',
  appBaseUrl: process.env.APP_BASE_URL ?? 'http://localhost:3000',
};
