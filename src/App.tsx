import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { HomePage } from './pages/HomePage';
import { TourPage } from './pages/TourPage';
import { StudioPage } from './pages/StudioPage';

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/tour" element={<TourPage />} />
          <Route path="/tour/" element={<TourPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/studio/" element={<StudioPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
