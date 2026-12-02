import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { fetchCharacters } from '../shared/characterApi';
import type { Character, CharactersResponse } from '../types/character';
import type { CatalogQuery } from './useCatalogQuery';

type StateSetter<T> = Dispatch<SetStateAction<T>>;

type CatalogState = {
  characters: Character[];
  totalPages: number;
  loadedKey: string;
  dataKey: string;
  error: string;
  errorKey: string;
  failedRequest: CatalogQuery | null;
  retryTarget: CatalogQuery | null;
};

type CatalogActions = {
  setCharacters: StateSetter<Character[]>;
  setTotalPages: StateSetter<number>;
  setLoadedKey: StateSetter<string>;
  setDataKey: StateSetter<string>;
  setError: StateSetter<string>;
  setErrorKey: StateSetter<string>;
  setFailedRequest: StateSetter<CatalogQuery | null>;
  setRetryTarget: StateSetter<CatalogQuery | null>;
};

type CatalogQuerySetter = (query: CatalogQuery, replace?: boolean) => void;
type QueryRef = { current: CatalogQuery | null };
type KeyRef = { current: string };

type CatalogRequest = {
  query: CatalogQuery;
  retryTarget: CatalogQuery | null;
  actions: CatalogActions;
  lastSuccessfulQuery: QueryRef;
  completedRetryKey: KeyRef;
  setCatalogQuery: CatalogQuerySetter;
};

function handleCatalogSuccess(data: CharactersResponse, request: CatalogRequest) {
  const { query, retryTarget, actions, lastSuccessfulQuery, completedRetryKey, setCatalogQuery } =
    request;
  actions.setCharacters(data.results);
  actions.setTotalPages(data.info.pages);
  actions.setError('');
  actions.setErrorKey('');
  actions.setFailedRequest(null);
  actions.setDataKey(query.key);
  lastSuccessfulQuery.current = query;
  actions.setLoadedKey(query.key);

  if (retryTarget) {
    completedRetryKey.current = query.key;
    setCatalogQuery(retryTarget, true);
    actions.setRetryTarget(null);
  }
}

function handleCatalogFailure(requestError: unknown, request: CatalogRequest) {
  const { query, retryTarget, actions, lastSuccessfulQuery, setCatalogQuery } = request;
  if (requestError instanceof DOMException && requestError.name === 'AbortError') {
    return;
  }

  if (requestError instanceof Error && requestError.message === 'No characters found') {
    actions.setError('No characters found. Try a different search.');
    actions.setErrorKey(query.key);
    actions.setFailedRequest(null);
    actions.setLoadedKey(query.key);
    if (retryTarget) {
      setCatalogQuery(retryTarget, true);
      actions.setRetryTarget(null);
    }
    return;
  }

  const previousQuery = lastSuccessfulQuery.current;
  actions.setError('Unable to load characters. Check your connection and try again.');
  actions.setErrorKey(query.key);
  actions.setFailedRequest(query);
  actions.setRetryTarget(null);
  if (previousQuery) {
    actions.setLoadedKey(previousQuery.key);
    setCatalogQuery(previousQuery, true);
  } else {
    actions.setLoadedKey(query.key);
  }
}

function shouldSkipCatalogRequest(
  dataKey: string,
  activeKey: string,
  loadedKey: string,
  retryTarget: CatalogQuery | null,
  completedRetryKey: KeyRef,
) {
  if (dataKey === activeKey) {
    if (completedRetryKey.current === activeKey) {
      completedRetryKey.current = '';
    }
    return true;
  }
  if (completedRetryKey.current && completedRetryKey.current === dataKey) {
    return true;
  }
  return !retryTarget && loadedKey === activeKey;
}

type RequestEffectOptions = {
  page: number;
  search: string;
  requestKey: string;
  dataKey: string;
  loadedKey: string;
  retryTarget: CatalogQuery | null;
  actions: CatalogActions;
  lastSuccessfulQuery: QueryRef;
  completedRetryKey: KeyRef;
  setCatalogQuery: CatalogQuerySetter;
};

function startCatalogRequest(options: RequestEffectOptions) {
  const { page, search, requestKey, dataKey, loadedKey, retryTarget, actions } = options;
  const activePage = retryTarget?.page ?? page;
  const activeSearch = retryTarget?.search ?? search;
  const activeKey = retryTarget?.key ?? requestKey;

  if (
    shouldSkipCatalogRequest(dataKey, activeKey, loadedKey, retryTarget, options.completedRetryKey)
  ) {
    return;
  }

  const controller = new AbortController();
  const request: CatalogRequest = {
    query: { page: activePage, search: activeSearch, key: activeKey },
    retryTarget,
    actions,
    lastSuccessfulQuery: options.lastSuccessfulQuery,
    completedRetryKey: options.completedRetryKey,
    setCatalogQuery: options.setCatalogQuery,
  };

  fetchCharacters(activePage, activeSearch, controller.signal)
    .then((data) => handleCatalogSuccess(data, request))
    .catch((requestError: unknown) => handleCatalogFailure(requestError, request));

  return () => controller.abort();
}

type CatalogRequestOptions = {
  page: number;
  search: string;
  requestKey: string;
  state: CatalogState;
  actions: CatalogActions;
  setCatalogQuery: CatalogQuerySetter;
};

function useCatalogRequest(options: CatalogRequestOptions) {
  const { page, search, requestKey, state, actions, setCatalogQuery } = options;
  const { dataKey, loadedKey, retryTarget } = state;
  const completedRetryKey = useRef('');
  const lastSuccessfulQuery = useRef<CatalogQuery | null>(null);

  useEffect(
    () =>
      startCatalogRequest({
        page,
        search,
        requestKey,
        dataKey,
        loadedKey,
        retryTarget,
        actions,
        lastSuccessfulQuery,
        completedRetryKey,
        setCatalogQuery,
      }),
    [actions, dataKey, loadedKey, page, requestKey, retryTarget, search, setCatalogQuery],
  );

  return {
    isLoading: state.loadedKey !== requestKey && state.dataKey !== requestKey,
    hasCurrentData: state.dataKey === requestKey,
    hasVisibleError:
      Boolean(state.error) && (Boolean(state.failedRequest) || state.errorKey === requestKey),
  };
}

type CatalogDataOptions = {
  page: number;
  search: string;
  requestKey: string;
  setCatalogQuery: CatalogQuerySetter;
};

function useCatalogState() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loadedKey, setLoadedKey] = useState('');
  const [dataKey, setDataKey] = useState('');
  const [error, setError] = useState('');
  const [errorKey, setErrorKey] = useState('');
  const [failedRequest, setFailedRequest] = useState<CatalogQuery | null>(null);
  const [retryTarget, setRetryTarget] = useState<CatalogQuery | null>(null);
  const state = {
    characters,
    totalPages,
    loadedKey,
    dataKey,
    error,
    errorKey,
    failedRequest,
    retryTarget,
  };
  const actions = useMemo(
    () => ({
      setCharacters,
      setTotalPages,
      setLoadedKey,
      setDataKey,
      setError,
      setErrorKey,
      setFailedRequest,
      setRetryTarget,
    }),
    [],
  );
  return { state, actions };
}

export function useCatalogData({ page, search, requestKey, setCatalogQuery }: CatalogDataOptions) {
  const { state, actions } = useCatalogState();
  const requestStatus = useCatalogRequest({
    page,
    search,
    requestKey,
    state,
    actions,
    setCatalogQuery,
  });

  const retryRequest = useCallback(() => {
    if (!state.failedRequest) {
      return;
    }
    actions.setError('');
    actions.setErrorKey('');
    if (state.dataKey !== requestKey) {
      actions.setLoadedKey('');
    }
    actions.setRetryTarget(state.failedRequest);
  }, [actions, requestKey, state.dataKey, state.failedRequest]);

  return { ...state, ...requestStatus, retryRequest };
}
