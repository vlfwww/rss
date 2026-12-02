import { useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getPageNumber } from '../shared/url';

export type CatalogQuery = {
  page: number;
  search: string;
  key: string;
};

type SetCatalogQuery = (query: CatalogQuery, replace?: boolean) => void;

function useCatalogNavigation(setSearchParams: ReturnType<typeof useSearchParams>[1]) {
  const updateSearch = useCallback(
    (value: string) => {
      setSearchParams((currentParams) => {
        const nextParams = new URLSearchParams(currentParams);
        if (value) {
          nextParams.set('search', value);
        } else {
          nextParams.delete('search');
        }
        nextParams.set('page', '1');
        return nextParams;
      });
    },
    [setSearchParams],
  );

  const updatePage = useCallback(
    (nextPage: number) => {
      setSearchParams((currentParams) => {
        const nextParams = new URLSearchParams(currentParams);
        nextParams.set('page', String(nextPage));
        return nextParams;
      });
    },
    [setSearchParams],
  );

  return { updateSearch, updatePage };
}

export function useCatalogQuery() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = getPageNumber(searchParams);
  const search = searchParams.get('search') ?? '';
  const requestKey = `${page}|${search}`;

  const setCatalogQuery = useCallback<SetCatalogQuery>(
    (query, replace = false) => {
      setSearchParams(
        (currentParams) => {
          const nextParams = new URLSearchParams(currentParams);
          nextParams.set('page', String(query.page));
          if (query.search) {
            nextParams.set('search', query.search);
          } else {
            nextParams.delete('search');
          }
          return nextParams;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  useEffect(() => {
    if (!searchParams.has('page') || searchParams.get('page') !== String(page)) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', String(page));
      setSearchParams(nextParams, { replace: true });
    }
  }, [page, searchParams, setSearchParams]);

  const { updateSearch, updatePage } = useCatalogNavigation(setSearchParams);

  return { page, search, searchParams, requestKey, setCatalogQuery, updateSearch, updatePage };
}
