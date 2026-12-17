import { Link, useParams } from 'react-router';
import { useCharacterListParams } from '../hooks/useCharacterListParams';
import { buildCharactersUrl } from '../routing/urlState';

export default function CharacterDetailPage() {
  const { id } = useParams();
  const { page, search } = useCharacterListParams();

  return (
    <aside>
      <h2>Character #{id}</h2>
      <p>Details will load here.</p>
      <Link to={buildCharactersUrl({ page, search })}>Close</Link>
    </aside>
  );
}
