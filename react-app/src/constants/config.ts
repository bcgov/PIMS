export interface IConfig {
  API_HOST: string;
  AUTH_HOST: string;
  NODE_ENV: string;
}

export const getConfig = (): IConfig => {
  return {
    API_HOST: '/api/v2',
    AUTH_HOST: '/api/auth',
    NODE_ENV: import.meta.env.MODE,
  };
};
