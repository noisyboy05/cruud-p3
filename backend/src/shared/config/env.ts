export interface AppConfig {
  port: number;
  corsOrigin: string;
  nodeEnv: string;
}

export function loadConfig(): AppConfig {
  return {
    port: Number(process.env.PORT ?? 3000),
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:4200',
    nodeEnv: process.env.NODE_ENV ?? 'development',
  };
}
