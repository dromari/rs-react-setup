import { Link, Outlet } from 'react-router';
import { useCharacterListParams } from '../hooks/useCharacterListParams';
import { buildCharacterDetailUrl } from '../routing/urlState';

export default function CharactersPage() {
  const { page, search, setPage, setSearch } = useCharacterListParams();
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
  };
  return (
    <div>
      <section>
        <h1>Characters</h1>
        <input
          type="search"
          value={search}
          onChange={handleSearchChange}
          placeholder="Search characters..."
        />
        <ul>
          <li>
            <Link to={buildCharacterDetailUrl(1, { page, search })}>Rick Sanchez</Link>
          </li>
        </ul>
        <div>
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Prev
          </button>

          <span>Page {page}</span>

          <button type="button" onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      </section>
      <Outlet />
    </div>
  );
}
