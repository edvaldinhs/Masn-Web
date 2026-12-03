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
const ModerationPage = lazy(() =>
  import('../features/moderation/ModerationPage').then((m) => ({ default: m.ModerationPage })),
);
const AboutPage = lazy(() =>
  import('../features/about/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const PrivacyPage = lazy(() =>
  import('../features/legal/LegalPages').then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazy(() =>
  import('../features/legal/LegalPages').then((m) => ({ default: m.TermsPage })),
);
const AccessibilityPage = lazy(() =>
  import('../features/legal/LegalPages').then((m) => ({ default: m.AccessibilityPage })),
);

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <MapPage /> },
      { path: '/local/:id', element: <MapPage /> },
      { path: '/contribuir', element: <ContributionWizard /> },
      { path: '/conta', element: <AccountPage /> },
      { path: '/moderacao', element: <ModerationPage /> },
      { path: '/sobre', element: <AboutPage /> },
      { path: '/privacidade', element: <PrivacyPage /> },
      { path: '/termos', element: <TermsPage /> },
      { path: '/acessibilidade', element: <AccessibilityPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
