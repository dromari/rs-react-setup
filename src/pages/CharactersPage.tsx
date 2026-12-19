import type { ChangeEvent } from 'react';
import { Link, Outlet } from 'react-router';
import type { Character } from '../api/types';
import { useCharacterListParams } from '../hooks/useCharacterListParams';
import { useCharacters } from '../hooks/useCharacters';
import { buildCharacterDetailUrl } from '../routing/urlState';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

function PaginationControls({ page, totalPages, onPageChange }: PaginationProps) {
  return (
    <div className="pagination">
      <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Prev
      </button>
      <span>
        Page {page} of {totalPages}
      </span>
      <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Next
      </button>
    </div>
  );
}

interface CharacterCardProps {
  character: Character;
  page: number;
  search: string;
}

function CharacterCard({ character, page, search }: CharacterCardProps) {
  return (
    <li>
      <Link className="character-card" to={buildCharacterDetailUrl(character.id, { page, search })}>
        <img src={character.image} alt={character.name} width={56} height={56} />
        <div>
          <strong>{character.name}</strong>
          <span>
            {character.status} · {character.species}
          </span>
        </div>
      </Link>
    </li>
  );
}

export default function CharactersPage() {
  const { page, search, setPage, setSearch } = useCharacterListParams();
  const { data, isLoading, isEmpty, error } = useCharacters(page, search);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
  };

  return (
    <div className="master-detail">
      <section className="list-panel">
        <h1>Characters</h1>
        <input
          type="search"
          aria-label="Search characters"
          value={search}
          onChange={handleSearchChange}
          placeholder="Search characters..."
        />

        {isLoading && <output>Loading characters...</output>}
        {error && <p role="alert">{error}</p>}
        {isEmpty && <p>No characters found.</p>}

        {!isLoading && !error && data && data.results.length > 0 && (
          <>
            <ul className="character-list">
              {data.results.map((character) => (
                <CharacterCard
                  key={character.id}
                  character={character}
                  page={page}
                  search={search}
                />
              ))}
            </ul>
            <PaginationControls page={page} totalPages={data.info.pages} onPageChange={setPage} />
          </>
        )}
      </section>
      <Outlet />
    </div>
  );
}
