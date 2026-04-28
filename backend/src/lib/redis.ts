const cache = new Map<string, { value: any, expiry: number }>();

export const cacheSet = async (key: string, value: any, ttlSeconds: number = 3600) => {
  const expiry = Date.now() + (ttlSeconds * 1000);
  cache.set(key, { value, expiry });
};

export const cacheGet = async <T>(key: string): Promise<T | null> => {
  const data = cache.get(key);
  if (!data) return null;
  if (Date.now() > data.expiry) {
    cache.delete(key);
    return null;
  }
  return data.value as T;
};

export const cacheDelete = async (key: string) => {
  cache.delete(key);
};
