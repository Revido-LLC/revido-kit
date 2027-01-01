'use client';

import {LoadErrorPage} from '../features/loading/load-error-page';

export default function ErrorPage({error}: {error: unknown}) {
  return <LoadErrorPage error={error} />;
}
