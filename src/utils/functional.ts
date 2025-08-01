

export const compose = <T>(...fns: Array<(arg: T) => T>) => (x: T): T =>
  fns.reduce((acc, fn) => fn(acc), x);

export const safeAsync = <T>(fn: () => Promise<T>): Promise<{ success: boolean; data?: T; error?: Error }> =>
  (async () => {
    try {
      const data = await fn();
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error as Error };
    }
  })();

export const tap = <T>(fn: (arg: T) => void) => (arg: T): T => {
  fn(arg);
  return arg;
};

export const tapAsync = <T>(fn: (arg: T) => Promise<void>) => async (arg: T): Promise<T> => {
  await fn(arg);
  return arg;
};

export const memoize = <T extends (...args: any[]) => any>(fn: T): T => {
  const cache = new Map<string, ReturnType<T>>();
  
  return ((...args: any[]) => {
    const key = JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    
    const result = fn(...args);
    cache.set(key, result);
    return result;
  }) as T;
};

export const debounce = <T extends (...args: any[]) => Promise<any>>(
  fn: T,
  delay: number
): T => {
  let timeoutId: NodeJS.Timeout;
  
  return ((...args: any[]) =>
    new Promise((resolve) => {
      clearTimeout(timeoutId);
      
      timeoutId = setTimeout(async () => {
        const result = await fn(...args);
        resolve(result);
      }, delay);
    })) as T;
};

export const throttle = <T extends (...args: any[]) => Promise<any>>(
  fn: T,
  limit: number
): T => {
  let inThrottle = false;
  
  return ((...args: any[]) =>
    new Promise((resolve) => {
      if (!inThrottle) {
        inThrottle = true;
        
        fn(...args).then((result) => {
          resolve(result);
          
          setTimeout(() => {
            inThrottle = false;
          }, limit);
        });
      }
    })) as T;
};

export const retry = async <T>(
  fn: () => Promise<T>,
  retries: number,
  delay: number = 1000
): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) throw error;
    
    await new Promise(resolve => setTimeout(resolve, delay));
    return retry(fn, retries - 1, delay * 2);
  }
};

export const batchProcess = async <T, R>(
  items: T[],
  processFn: (item: T) => Promise<R>,
  batchSize: number = 10
): Promise<R[]> => {
  const batches: T[][] = [];
  
  for (let i = 0; i < items.length; i += batchSize) {
    batches.push(items.slice(i, i + batchSize));
  }
  
  const results: R[] = [];
  
  for (const batch of batches) {
    const batchResults = await Promise.all(batch.map(processFn));
    results.push(...batchResults);
  }
  
  return results;
};

export const uniqueBy = <T>(keyFn: (item: T) => any) => (items: T[]): T[] => {
  const seen = new Set();
  
  return items.filter(item => {
    const key = keyFn(item);
    
    if (seen.has(key)) {
      return false;
    }
    
    seen.add(key);
    return true;
  });
};

export const sortBy = <T>(keyFn: (item: T) => any, direction: 'asc' | 'desc' = 'asc') =>
  (items: T[]): T[] => {
    return [...items].sort((a, b) => {
      const valA = keyFn(a);
      const valB = keyFn(b);
      
      if (direction === 'asc') {
        return valA < valB ? -1 : valA > valB ? 1 : 0;
      } else {
        return valA > valB ? -1 : valA < valB ? 1 : 0;
      }
    });
  };

