export declare const compose: <T>(...fns: Array<(arg: T) => T>) => (x: T) => T;
export declare const pipeAsync: <T>(...fns: Array<(arg: T) => Promise<T>>) => (x: T) => Promise<T>;
export declare const safeAsync: <T>(fn: () => Promise<T>) => Promise<{
    success: boolean;
    data?: T;
    error?: Error;
}>;
export declare const tap: <T>(fn: (arg: T) => void) => (arg: T) => T;
export declare const tapAsync: <T>(fn: (arg: T) => Promise<void>) => (arg: T) => Promise<T>;
export declare const memoize: <T extends (...args: any[]) => any>(fn: T) => T;
export declare const debounce: <T extends (...args: any[]) => Promise<any>>(fn: T, delay: number) => T;
export declare const throttle: <T extends (...args: any[]) => Promise<any>>(fn: T, limit: number) => T;
export declare const retry: <T>(fn: () => Promise<T>, retries: number, delay?: number) => Promise<T>;
export declare const batchProcess: <T, R>(items: T[], processFn: (item: T) => Promise<R>, batchSize?: number) => Promise<R[]>;
export declare const uniqueBy: <T>(keyFn: (item: T) => any) => (items: T[]) => T[];
export declare const sortBy: <T>(keyFn: (item: T) => any, direction?: "asc" | "desc") => (items: T[]) => T[];
