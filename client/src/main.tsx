
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from 'react-router';

import './index.css';
import App from './App.tsx';

import { ProjectDetailsPage } from './projectDetailPage/ProjectDetailsPage.tsx';
import { ThemeProvider } from './components/context/ThemeProvider.tsx';
import { RouteFocus } from './components/RouteFocus/RouteFocus.tsx';
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
    <BrowserRouter>
     <RouteFocus />
      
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
            <main 
            id='main-content'
            tabIndex={-1}
            className="project-details-page">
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
    </ThemeProvider>
  </StrictMode>
);
