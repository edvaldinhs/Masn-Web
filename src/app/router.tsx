import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';
import { AppLayout, NotFoundPage } from './layout';

const MapPage = lazy(() => import('../features/map/MapPage').then((m) => ({ default: m.MapPage })));
const ContributionWizard = lazy(() =>
  import('../features/contributions/ContributionWizard').then((m) => ({ default: m.ContributionWizard })),
);
const AccountPage = lazy(() =>
  import('../features/auth/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const AboutPage = lazy(() =>
  import('../features/about/AboutPage').then((m) => ({ default: m.AboutPage })),
);

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <MapPage /> },
      { path: '/local/:id', element: <MapPage /> },
      { path: '/contribuir', element: <ContributionWizard /> },
      { path: '/conta', element: <AccountPage /> },
      { path: '/sobre', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
