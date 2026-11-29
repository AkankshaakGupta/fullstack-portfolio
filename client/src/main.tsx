
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from 'react-router';

import './index.css';
import App from './App.tsx';

import { ProjectDetailsPage } from './pages/ProjectDetailsPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<App />}
        />

        <Route
          path="/projects/:id"
          element={<ProjectDetailsPage />}
        />

        <Route
          path="*"
          element={
            <main className="project-details-page">
              <h1>Page Not Found</h1>

              <p>
                The requested page does not exist.
              </p>

              <Link to="/" className="back-link">
                Back to portfolio
              </Link>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
