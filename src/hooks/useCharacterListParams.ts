import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { createCharacterSearchParams, DEFAULT_PAGE, parsePageParam } from '../routing/urlState';

export function useCharacterListParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawPage = searchParams.get('page');
  const page = parsePageParam(rawPage);
  const search = searchParams.get('search') ?? '';

  useEffect(() => {
    if (rawPage === null || String(page) !== rawPage) {
      setSearchParams(createCharacterSearchParams({ page, search }), {
        replace: true,
      });
    }
  }, [rawPage, page, search, setSearchParams]);

  const setPage = (nextPage: number) => {
    setSearchParams(createCharacterSearchParams({ page: nextPage, search }));
  };

  const setSearch = (nextSearch: string) => {
    setSearchParams(createCharacterSearchParams({ page: DEFAULT_PAGE, search: nextSearch }));
  };

  return { page, search, setPage, setSearch };
}
