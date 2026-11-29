import { FormEvent,useState } from 'react';
import { Button } from 'react-bootstrap';
import { useNavigate,Link } from 'react-router-dom';
import axios from 'axios';
import {authStarted,authFinished,authFailed,errorMessage,useAppDispatch,useAppSelector,SensitivityUser} from '../store/sensitivityStore';
export function AuthPage(){
 const [name,setName]=useState('');const [password,setPassword]=useState('');const [message,setMessage]=useState('');const dispatch=useAppDispatch();const {user,error,busy}=useAppSelector(s=>s.auth);const navigate=useNavigate();
 if(import.meta.env.VITE_DATA_MODE==='mock') return <section className="page registerPage"><h1>Учебный режим</h1><p>Вход и регистрация доступны в локальной версии приложения.</p><Link to="/services">К расчётам</Link></section>;
 async function submit(e:FormEvent){e.preventDefault();dispatch(authStarted());try{const r=await axios.post<{user:SensitivityUser}>('/api/users/auth',{name,password},{withCredentials:true,timeout:8000});dispatch(authFinished(r.data.user));setPassword('');navigate('/services');}catch(e){dispatch(authFailed(errorMessage(e)));}}
 async function register(){if(!name.trim()||password.length<8){setMessage('Введите имя и пароль не короче 8 символов');return;}dispatch(authStarted());try{await axios.post('/api/users/register',{name,password},{withCredentials:true,timeout:8000});dispatch(authFinished(null));setMessage('Регистрация выполнена. Нажмите «Войти».');}catch(e){dispatch(authFailed(errorMessage(e)));}}
 return <section className="page registerPage"><h1>Вход и регистрация</h1><form onSubmit={submit}><fieldset disabled={busy}>
 <label>Имя пользователя<input name="username" required maxLength={100} autoComplete="username" value={name} onChange={e=>setName(e.target.value)}/></label>
 <label>Пароль<input name="password" type="password" required minLength={8} maxLength={72} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
 <Button type="submit">Войти</Button><Button type="button" onClick={()=>void register()}>Зарегистрироваться</Button></fieldset></form>
 {user&&<p>Вы вошли как {user.name}</p>}<p role="status">{error||message}</p><p><Link to="/services">Плитка</Link> · <Link to="/feed">Лента</Link> · <a href="http://localhost:3000/api" target="_blank" rel="noreferrer">Swagger</a></p></section>;
}
