import type { RouteObject } from 'react-router';
import { CurriculumPage } from '@/ui/features/curriculum/CurriculumPage';
import { DashboardPage } from '@/ui/features/dashboard/DashboardPage';
import { NotFoundPage } from '@/ui/features/not-found/NotFoundPage';
import { ProgressPage } from '@/ui/features/progress/ProgressPage';
import { Layout } from './Layout';

/**
 * Every route in contracts/ui-routes.md. Only the dashboard, curriculum and progress screens are in
 * the initial bundle; the rest (with Motion and dnd-kit) load on demand (plan Performance Goals).
 */
export const routes: RouteObject[] = [
  {
    element: <Layout />,
    // Shown for a moment when the first page opened is one that loads on demand.
    HydrateFallback: RouteLoading,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'learn', element: <CurriculumPage /> },
      {
        path: 'learn/:moduleId/test-out',
        lazy: async () => ({
          Component: (await import('@/ui/features/curriculum/TestOutPage')).TestOutPage,
        }),
      },
      {
        path: 'learn/:moduleId/:lessonId',
        lazy: async () => ({
          Component: (await import('@/ui/features/lesson-viewer/LessonViewerPage'))
            .LessonViewerPage,
        }),
      },
      {
        path: 'tiles',
        lazy: async () => ({
          Component: (await import('@/ui/features/tile-gallery/TileGalleryPage')).TileGalleryPage,
        }),
      },
      {
        path: 'glossary',
        lazy: async () => ({
          Component: (await import('@/ui/features/glossary/GlossaryPage')).GlossaryPage,
        }),
      },
      {
        path: 'rules',
        lazy: async () => ({
          Component: (await import('@/ui/features/rules/RulesChooserPage')).RulesChooserPage,
        }),
      },
      {
        path: 'rules/chinese-classical',
        lazy: async () => ({
          Component: (await import('@/ui/features/rules/ChineseClassicalRulesPage'))
            .ChineseClassicalRulesPage,
        }),
      },
      {
        path: 'rules/compare',
        lazy: async () => ({
          Component: (await import('@/ui/features/rules/ComparisonPage')).ComparisonPage,
        }),
      },
      {
        path: 'rules/hong-kong',
        lazy: async () => ({
          Component: (await import('@/ui/features/rules/HongKongRulesPage')).HongKongRulesPage,
        }),
      },
      {
        path: 'practice',
        lazy: async () => ({
          Component: (await import('@/ui/features/practice/PracticePage')).PracticePage,
        }),
      },
      {
        path: 'play',
        lazy: async () => ({ Component: (await import('@/ui/features/play/PlayPage')).PlayPage }),
      },
      {
        path: 'play/game',
        lazy: async () => ({
          Component: (await import('@/ui/features/play/GameTablePage')).GameTablePage,
        }),
      },
      { path: 'progress', element: <ProgressPage /> },
      {
        path: 'progress/review',
        lazy: async () => ({
          Component: (await import('@/ui/features/progress/ReviewMistakesPage')).ReviewMistakesPage,
        }),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

function RouteLoading() {
  return (
    <p role="status" className="p-8 text-center text-ink-700">
      Loading…
    </p>
  );
}
