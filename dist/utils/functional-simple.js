"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sortBy = exports.uniqueBy = exports.batchProcess = exports.retry = exports.throttle = exports.debounce = exports.memoize = exports.tapAsync = exports.tap = exports.safeAsync = exports.pipeAsync = exports.compose = void 0;
const compose = (...fns) => (x) => fns.reduce((acc, fn) => fn(acc), x);
exports.compose = compose;
const pipeAsync = (...fns) => async (x) => fns.reduce(async (acc, fn) => fn(await acc), x);
exports.pipeAsync = pipeAsync;
const safeAsync = (fn) => (async () => {
    try {
        const data = await fn();
        return { success: true, data };
    }
    catch (error) {
        return { success: false, error: error };
    }
})();
exports.safeAsync = safeAsync;
const tap = (fn) => (arg) => {
    fn(arg);
    return arg;
};
exports.tap = tap;
const tapAsync = (fn) => async (arg) => {
    await fn(arg);
    return arg;
};
exports.tapAsync = tapAsync;
const memoize = (fn) => {
    const cache = new Map();
    return ((...args) => {
        const key = JSON.stringify(args);
        if (cache.has(key)) {
            return cache.get(key);
        }
        const result = fn(...args);
        cache.set(key, result);
        return result;
    });
};
exports.memoize = memoize;
const debounce = (fn, delay) => {
    let timeoutId;
    return ((...args) => new Promise((resolve) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(async () => {
            const result = await fn(...args);
            resolve(result);
        }, delay);
    }));
};
exports.debounce = debounce;
const throttle = (fn, limit) => {
    let inThrottle = false;
    return ((...args) => new Promise((resolve) => {
        if (!inThrottle) {
            inThrottle = true;
            fn(...args).then((result) => {
                resolve(result);
                setTimeout(() => {
                    inThrottle = false;
                }, limit);
            });
        }
    }));
};
exports.throttle = throttle;
const retry = async (fn, retries, delay = 1000) => {
    try {
        return await fn();
    }
    catch (error) {
        if (retries <= 0)
            throw error;
        await new Promise(resolve => setTimeout(resolve, delay));
        return (0, exports.retry)(fn, retries - 1, delay * 2);
    }
};
exports.retry = retry;
const batchProcess = async (items, processFn, batchSize = 10) => {
    const batches = [];
    for (let i = 0; i < items.length; i += batchSize) {
        batches.push(items.slice(i, i + batchSize));
    }
    const results = [];
    for (const batch of batches) {
        const batchResults = await Promise.all(batch.map(processFn));
        results.push(...batchResults);
    }
    return results;
};
exports.batchProcess = batchProcess;
const uniqueBy = (keyFn) => (items) => {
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
exports.uniqueBy = uniqueBy;
const sortBy = (keyFn, direction = 'asc') => (items) => {
    return [...items].sort((a, b) => {
        const valA = keyFn(a);
        const valB = keyFn(b);
        if (direction === 'asc') {
            return valA < valB ? -1 : valA > valB ? 1 : 0;
        }
        else {
            return valA > valB ? -1 : valA < valB ? 1 : 0;
        }
    });
};
exports.sortBy = sortBy;
//# sourceMappingURL=functional-simple.js.map