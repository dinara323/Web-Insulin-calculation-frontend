import axios from 'axios';
import { Nav, Navbar } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import { authStarted,authFinished,authFailed,errorMessage,resetFilter,useAppDispatch,useAppSelector } from '../store/sensitivityStore';
export function TabBar() {
 const navigate=useNavigate();const {pathname}=useLocation();const dispatch=useAppDispatch();const user=useAppSelector(s=>s.auth.user);const busy=useAppSelector(s=>s.auth.busy||s.calculations.pending>0);
 async function logout(){dispatch(authStarted());try {await axios.post('/api/users/logout',{}, {withCredentials:true,timeout:8000});dispatch(authFinished(null));dispatch(resetFilter());navigate('/services');}catch(e){dispatch(authFailed(errorMessage(e)));navigate('/auth');}}
 return <Navbar className="bottomNav"><Nav>
 {[['/feed','Лента'],['/add','Добавление'],['/services','Плитка']].map(([path,label])=><Nav.Link as="button" key={path} disabled={busy||(path==='/add'&&!user)} active={pathname.startsWith(path)} onClick={()=>navigate(path)}>{label}</Nav.Link>)}
 <Nav.Link as="button" disabled={busy} active={pathname==='/auth'} onClick={()=>user?void logout():navigate('/auth')}>{user?'Выход':'Вход'}</Nav.Link>
 </Nav></Navbar>;
}
