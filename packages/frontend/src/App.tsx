//-----------------------------------------------------------------------
// <copyright company="Microsoft Corporation">
//        Copyright (c) Microsoft Corporation.  All rights reserved.
//        Licensed under the MIT license. See LICENSE file in the project root for full license information.
// </copyright>
//-----------------------------------------------------------------------

import { AppShell } from './shell/AppShell';
import { useHash } from './shell/use-route';
import { WeightSample } from './shell/WeightSample';

// The page canvas is intentionally empty; Power BI semantic model visuals come next.
function App() {
  const hash = useHash();
  if (hash === '#/weight-sample') return <WeightSample />;
  return <AppShell />;
}

export default App;
