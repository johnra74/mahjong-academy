import { useState } from 'react';
import { RouterProvider } from 'react-router';
import { readDevFlags } from './devFlags';
import { AppProviders } from './providers/AppProviders';
import { createAppRouter } from './router';
import { DevFlagsContext } from '@/ui/state/contexts';

export function App() {
  const [flags] = useState(() => readDevFlags());
  const [router] = useState(createAppRouter);
  return (
    <AppProviders unlockAll={flags.unlockAll ?? false}>
      <DevFlagsContext.Provider value={flags}>
        <RouterProvider router={router} />
      </DevFlagsContext.Provider>
    </AppProviders>
  );
}
