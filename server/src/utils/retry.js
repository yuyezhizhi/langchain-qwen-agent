/**
 * 智能重试机制 - 指数退避、降级方案、错误分类
 */

/**
 * 错误类型枚举
 */
export const ErrorType = {
  NETWORK: 'NETWORK',
  TIMEOUT: 'TIMEOUT',
  RATE_LIMIT: 'RATE_LIMIT',
  AUTH: 'AUTH',
  SERVER: 'SERVER',
  VALIDATION: 'VALIDATION',
  UNKNOWN: 'UNKNOWN',
};

/**
 * 错误分类
 */
export function classifyError(error) {
  const message = error.message?.toLowerCase() || '';
  const status = error.status || error.statusCode;

  if (status === 429 || message.includes('rate limit')) return ErrorType.RATE_LIMIT;
  if (status === 401 || status === 403) return ErrorType.AUTH;
  if (status >= 500) return ErrorType.SERVER;
  if (message.includes('timeout') || message.includes('etimedout')) return ErrorType.TIMEOUT;
  if (message.includes('fetch') || message.includes('network') || message.includes('econnrefused')) {
    return ErrorType.NETWORK;
  }
  if (status === 400 || message.includes('validation')) return ErrorType.VALIDATION;
  
  return ErrorType.UNKNOWN;
}

/**
 * 判断是否可重试
 */
export function isRetryable(error) {
  const type = classifyError(error);
  return [
    ErrorType.NETWORK,
    ErrorType.TIMEOUT,
    ErrorType.RATE_LIMIT,
    ErrorType.SERVER,
  ].includes(type);
}

/**
 * 计算退避延迟
 */
export function calculateBackoff(attempt, options = {}) {
  const {
    baseDelay = 1000,
    maxDelay = 30000,
    strategy = 'exponential',
    jitter = true,
  } = options;

  let delay;
  switch (strategy) {
    case 'linear':
      delay = baseDelay * attempt;
      break;
    case 'fixed':
      delay = baseDelay;
      break;
    case 'exponential':
    default:
      delay = baseDelay * Math.pow(2, attempt - 1);
  }

  delay = Math.min(delay, maxDelay);

  // 添加随机抖动
  if (jitter) {
    delay = delay * (0.5 + Math.random() * 0.5);
  }

  return Math.round(delay);
}

/**
 * 智能重试函数
 */
export async function smartRetry(fn, options = {}) {
  const {
    maxRetries = 3,
    baseDelay = 1000,
    maxDelay = 30000,
    strategy = 'exponential',
    jitter = true,
    timeout = null,
    fallback = null,
    onRetry = null,
    retryable = null,
  } = options;

  let lastError;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      // 超时控制
      if (timeout) {
        const result = await Promise.race([
          fn(attempt),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error(`Timeout after ${timeout}ms`)), timeout)
          ),
        ]);
        return result;
      }

      return await fn(attempt);
    } catch (error) {
      lastError = error;

      // 最后一次尝试
      if (attempt > maxRetries) {
        // 执行降级方案
        if (fallback) {
          try {
            return await fallback(error, attempt);
          } catch (fallbackError) {
            throw fallbackError;
          }
        }
        throw error;
      }

      // 检查是否可重试
      const shouldRetry = retryable 
        ? retryable(error) 
        : isRetryable(error);

      if (!shouldRetry) {
        throw error;
      }

      // 计算延迟
      const delay = calculateBackoff(attempt, {
        baseDelay,
        maxDelay,
        strategy,
        jitter,
      });

      // 回调
      if (onRetry) {
        await onRetry(error, attempt, delay);
      }

      // 等待
      await sleep(delay);
    }
  }

  throw lastError;
}

/**
 * 带缓存的重试
 */
export async function cachedRetry(cacheKey, fn, options = {}) {
  const { cache, ttl = 300000, ...retryOptions } = options;

  // 检查缓存
  if (cache?.has(cacheKey)) {
    const cached = cache.get(cacheKey);
    if (Date.now() - cached.timestamp < ttl) {
      return cached.data;
    }
  }

  // 执行重试
  const result = await smartRetry(fn, retryOptions);

  // 保存缓存
  if (cache) {
    cache.set(cacheKey, { data: result, timestamp: Date.now() });
  }

  return result;
}

/**
 * 批量重试
 */
export async function batchRetry(tasks, options = {}) {
  const { concurrency = 5, ...retryOptions } = options;
  const results = [];
  const errors = [];

  for (let i = 0; i < tasks.length; i += concurrency) {
    const batch = tasks.slice(i, i + concurrency);
    const batchResults = await Promise.allSettled(
      batch.map((task, index) =>
        smartRetry((attempt) => task(index + i, attempt), retryOptions)
      )
    );

    for (const result of batchResults) {
      if (result.status === 'fulfilled') {
        results.push(result.value);
      } else {
        errors.push(result.reason);
      }
    }
  }

  return {
    results,
    errors,
    successCount: results.length,
    failureCount: errors.length,
  };
}

/**
 * 创建重试包装器
 */
export function createRetryWrapper(options = {}) {
  return function(fn) {
    return async function(...args) {
      return smartRetry((attempt) => fn(...args, attempt), options);
    };
  };
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
