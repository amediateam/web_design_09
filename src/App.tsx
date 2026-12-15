import { AtlasPage } from './pages/AtlasPage';
export function App(){
  // TODO: inferred from build — route ownership not verified; local preview only.
  if (!['/','/atlas','/atlas/'].includes(location.pathname)) return <main className="shell"><h1>Page not found</h1><a href="/atlas">Return to demo</a></main>;
  return <AtlasPage/>;
}
