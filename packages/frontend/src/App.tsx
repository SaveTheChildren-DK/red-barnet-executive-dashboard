//-----------------------------------------------------------------------
// <copyright company="Microsoft Corporation">
//        Copyright (c) Microsoft Corporation.  All rights reserved.
//        Licensed under the MIT license. See LICENSE file in the project root for full license information.
// </copyright>
//-----------------------------------------------------------------------

import { AppShell } from './shell/AppShell';
import { FontSample } from './shell/FontSample';
import { useHash } from './shell/use-route';

// The page canvas is intentionally empty; Power BI semantic model visuals come next.
function App() {
  const hash = useHash();
  if (hash === '#/font-sample') return <FontSample />;
  return <AppShell />;
}

export default App;
