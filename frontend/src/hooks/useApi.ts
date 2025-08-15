import { useState, useEffect, useCallback } from 'react';

interface UseApiOptions<T> {
  immediate?: boolean;
  onSuccess?: (data: T) => void;
  onError?: (error: any) => void;
  initialData?: T | null;
}

interface UseApiResult<T> {
  data: T | null;
  loading: boolean;
  error: any;
  execute: (...args: any[]) => Promise<T>;
  reset: () => void;
  refetch: (...args: any[]) => Promise<T>;
}

export const useApi = <T, A extends any[]>(
  apiFunction: (...args: A) => Promise<T>,
  dependencies: React.DependencyList = [],
  options: UseApiOptions<T> = {}
): UseApiResult<T> => {
  const [data, setData] = useState<T | null>(options.initialData || null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<any>(null);

  const { 
    immediate = true, 
    onSuccess, 
    onError,
    initialData = null 
  } = options;

  const execute = useCallback(async (...args: A): Promise<T> => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await apiFunction(...args);
      setData(result);
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (err) {
      setError(err);
      
      if (onError) {
        onError(err);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, onSuccess, onError]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, dependencies);

  useEffect(() => {
    if (initialData) {
      setData(initialData);
    }
  }, [initialData]);

  const reset = useCallback(() => {
    setData(initialData);
    setError(null);
    setLoading(false);
  }, [initialData]);

  return {
    data,
    loading,
    error,
    execute,
    reset,
    refetch: execute,
  };
};

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  limit: number;
}

interface PaginatedApiResponse<T> {
  data: T[];
  pagination: Pagination;
}

interface UsePaginatedApiResult<T> {
  data: T[];
  pagination: Pagination;
  loading: boolean;
  error: any;
  fetchData: (newParams?: any) => Promise<PaginatedApiResponse<T>>;
  updateParams: (newParams: any) => void;
  nextPage: () => void;
  prevPage: () => void;
  goToPage: (page: number) => void;
  refetch: () => Promise<PaginatedApiResponse<T>>;
}

export const usePaginatedApi = <T, P extends object = {}>(
  apiFunction: (params: P & { page?: number; limit?: number; search?: string; status?: string; }) => Promise<PaginatedApiResponse<T>>,
  initialParams: P = {} as P
): UsePaginatedApiResult<T> => {
  const [data, setData] = useState<T[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    hasNextPage: false,
    hasPrevPage: false,
    limit: 10,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<any>(null);
  const [params, setParams] = useState<P>(initialParams);

  const fetchData = useCallback(async (newParams: any = {}): Promise<PaginatedApiResponse<T>> => {
    try {
      setLoading(true);
      setError(null);
      
      const mergedParams = { ...params, ...newParams };
      const result = await apiFunction(mergedParams);
      
      if (result.data) {
        setData(result.data[Object.keys(result.data)[0]] || []);
        setPagination(result.data.pagination || {} as Pagination);
      }
      
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, params]);

  const updateParams = useCallback((newParams: Partial<P>) => {
    setParams(prev => ({ ...prev, ...newParams }));
  }, []);

  const nextPage = useCallback(() => {
    if (pagination.hasNextPage) {
      fetchData({ page: pagination.currentPage + 1 });
    }
  }, [fetchData, pagination]);

  const prevPage = useCallback(() => {
    if (pagination.hasPrevPage) {
      fetchData({ page: pagination.currentPage - 1 });
    }
  }, [fetchData, pagination]);

  const goToPage = useCallback((page: number) => {
    fetchData({ page });
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, []);

  return {
    data,
    pagination,
    loading,
    error,
    fetchData,
    updateParams,
    nextPage,
    prevPage,
    goToPage,
    refetch: () => fetchData(params),
  };
};

interface UseApiSubmitOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: any) => void;
  resetOnSuccess?: boolean;
}

interface UseApiSubmitResult<T, D> {
  submit: (data: D) => Promise<T>;
  loading: boolean;
  error: any;
  success: boolean;
  reset: () => void;
}

export const useApiSubmit = <T, D>(
  apiFunction: (data: D) => Promise<T>,
  options: UseApiSubmitOptions<T> = {}
): UseApiSubmitResult<T, D> => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<any>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const { onSuccess, onError, resetOnSuccess = true } = options;

  const submit = useCallback(async (data: D): Promise<T> => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);
      
      const result = await apiFunction(data);
      setSuccess(true);
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      if (resetOnSuccess) {
        setTimeout(() => setSuccess(false), 3000);
      }
      
      return result;
    } catch (err) {
      setError(err);
      
      if (onError) {
        onError(err);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, onSuccess, onError, resetOnSuccess]);

  const reset = useCallback(() => {
    setError(null);
    setSuccess(false);
    setLoading(false);
  }, []);

  return {
    submit,
    loading,
    error,
    success,
    reset,
  };
};

export default useApi;