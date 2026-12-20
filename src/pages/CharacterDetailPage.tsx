import { Link, useParams } from 'react-router';
import { useCharacter } from '../hooks/useCharacter';
import { useCharacterListParams } from '../hooks/useCharacterListParams';
import { buildCharactersUrl } from '../routing/urlState';

export default function CharacterDetailPage() {
  const { id } = useParams();
  const { page, search } = useCharacterListParams();
  const { data, isLoading, error } = useCharacter(id);

  return (
    <aside aria-label="Character details">
      <Link to={buildCharactersUrl({ page, search })}>Close</Link>

      {isLoading && <output>Loading character details...</output>}

      {error && <p role="alert">{error}</p>}

      {!isLoading && !error && data && (
        <div>
          <h2>{data.name}</h2>
          <img src={data.image} alt={data.name} />
          <p>Status: {data.status}</p>
          <p>Species: {data.species}</p>
          <p>Gender: {data.gender}</p>
          <p>Origin: {data.origin.name}</p>
          <p>Location: {data.location.name}</p>
        </div>
      )}
    </aside>
  );
}
