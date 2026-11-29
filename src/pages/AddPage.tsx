import {FormEvent,useEffect,useState} from 'react';
import {Button,Form} from 'react-bootstrap';
import {Link,useNavigate} from 'react-router-dom';
import {createSensitivityCalculation,loadSensitivityDraft,publishSensitivityCalculation,deleteSensitivityCalculation,useAppDispatch,useAppSelector} from '../store/sensitivityStore';
export function AddPage(){
 const dispatch=useAppDispatch();const navigate=useNavigate();const user=useAppSelector(s=>s.auth.user);const {draft,pending}=useAppSelector(s=>s.calculations);
 const [name,setName]=useState('');const [description,setDescription]=useState('');const [image,setImage]=useState<File>();const [video,setVideo]=useState<File>();const [age,setAge]=useState('');const [weight,setWeight]=useState('');
 useEffect(()=>{if(user)void dispatch(loadSensitivityDraft());},[dispatch,user]);
 useEffect(()=>{setAge(draft?.age?.toString()||'');setWeight(draft?.weight?.toString()||'');},[draft]);
 async function create(e:FormEvent){e.preventDefault();try{await dispatch(createSensitivityCalculation({name,description,...(image?{image}:{}),...(video?{video}:{})})).unwrap();}catch{/* error displayed by layout */}}
 async function publish(e:FormEvent){e.preventDefault();if(!draft)return;try{const item=await dispatch(publishSensitivityCalculation({id:draft.id,age:Number(age),weight:Number(weight)})).unwrap();navigate(`/feed/${item.id}`);}catch{/* error displayed by layout */}}
 if(!user)return <section className="page"><h1>Добавление расчёта</h1><p>Для добавления нужно <Link to="/auth">войти</Link>.</p></section>;
 return <section className="page addPage"><h1>{draft?'Данные расчёта':'Добавление расчёта'}</h1>{draft?<Form onSubmit={publish}><h2>{draft.name}</h2><p>{draft.description}</p>
 <Form.Label htmlFor="age">Возраст, лет</Form.Label><Form.Control id="age" type="number" min={1} max={150} step={1} required value={age} onChange={e=>setAge(e.target.value)}/>
 <Form.Label htmlFor="weight">Вес, кг</Form.Label><Form.Control id="weight" type="number" min={1} max={500} step={1} required value={weight} onChange={e=>setWeight(e.target.value)}/>
 <p>Коэффициент рассчитает сервер при публикации.</p><Button className="themeButton" type="submit" disabled={!!pending}>Опубликовать</Button>
 <Button className="themeButton" disabled={!!pending} onClick={()=>{if(window.confirm('Удалить черновик?'))void dispatch(deleteSensitivityCalculation(draft.id));}}>Удалить черновик</Button>
 </Form>:<Form onSubmit={create}><Form.Label htmlFor="video">Видео (необязательно)</Form.Label><Form.Control id="video" type="file" accept="video/*" onChange={e=>setVideo((e.target as HTMLInputElement).files?.[0])}/>
 <Form.Label htmlFor="image">Фото (необязательно)</Form.Label><Form.Control id="image" type="file" accept="image/*" onChange={e=>setImage((e.target as HTMLInputElement).files?.[0])}/>
 <Form.Label htmlFor="name">Название</Form.Label><Form.Control id="name" required maxLength={200} value={name} onChange={e=>setName(e.target.value)}/>
 <Form.Label htmlFor="description">Описание</Form.Label><Form.Control id="description" as="textarea" required maxLength={500} value={description} onChange={e=>setDescription(e.target.value)}/>
 <Button type="submit" className="themeButton" disabled={!!pending}>Далее</Button></Form>}</section>;
}
