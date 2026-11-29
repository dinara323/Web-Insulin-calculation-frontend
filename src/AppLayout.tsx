import { InstallInsulin } from './components/InstallInsulin';
import { Outlet } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { TabBar } from './components/TabBar';
import { useAppSelector } from './store/sensitivityStore';
export function AppLayout() {
 const busy=useAppSelector(s=>s.calculations.pending>0||s.auth.busy);
 const error=useAppSelector(s=>s.calculations.error);
 return <div className="appShell"><div className="installBar"><InstallInsulin /></div><main className="appContent" aria-busy={busy} {...(busy ? { inert: "" } : {})}>
   <Outlet />{error&&<div className="requestError" role="alert">{error}</div>}
 </main><TabBar />{busy&&<div className="busyOverlay" role="status" aria-label="Загрузка"><Spinner animation="border"/><span>Загрузка…</span></div>}</div>;
}
