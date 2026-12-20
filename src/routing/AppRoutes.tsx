import { Navigate, Route, Routes } from 'react-router';
import AppLayout from '../layouts/AppLayout';
import AboutPage from '../pages/AboutPage';
import CharacterDetailPage from '../pages/CharacterDetailPage';
import CharactersPage from '../pages/CharactersPage';
import NotFoundPage from '../pages/NotFoundPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/characters?page=1" replace />} />
        <Route path="characters" element={<CharactersPage />}>
          <Route path=":id" element={<CharacterDetailPage />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
