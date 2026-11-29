import { useEffect } from 'react';
import { Button } from 'react-bootstrap';
import { useNavigate,useParams,useSearchParams } from 'react-router-dom';
import { ServiceVideo } from '../components/ServiceImage';
import {loadSensitivityFeed,likeSensitivityCalculation,deleteSensitivityCalculation,useAppDispatch,useAppSelector} from '../store/sensitivityStore';
export function DetailPage(){
 const {id}=useParams();const [params]=useSearchParams();const next=params.get('next')==='true';const navigate=useNavigate();const dispatch=useAppDispatch();
 const {feed:item,source}=useAppSelector(s=>s.calculations);const user=useAppSelector(s=>s.auth.user);
 useEffect(()=>{void dispatch(loadSensitivityFeed({id:id?Number(id):undefined,next}));},[dispatch,id,next,user]);
 if(!item)return <section className="page"><h1>Лента расчётов</h1><p>Нет доступной карточки</p></section>;
 return <article className="feedPage"><ServiceVideo src={item.videoUrl} poster={item.imageUrl} name={item.name}/>
 {source==='mock'&&<span className="mockBadge">Гостевой просмотр · mock</span>}
 <div className="feedOverlay"><div className="serviceContent"><h1>{item.name}</h1><p className="shortDescription">{item.description}</p><details><summary>Ещё ↓</summary><p>{item.description}</p></details>
 {!!user&&!!item.isCreator&&<Button className="themeButton" onClick={async()=>{if(window.confirm('Удалить этот расчёт?')){try{await dispatch(deleteSensitivityCalculation(item.id)).unwrap();navigate('/services');}catch{/* error displayed by layout */}}}}>Удалить</Button>}</div>
 <aside className="sideInfo"><div><span>Возраст</span><strong>{item.age??'—'} лет</strong></div><div><span>Вес</span><strong>{item.weight??'—'} кг</strong></div><div><span>КЧИ</span><strong>{item.sensitivityCoefficient??'—'}</strong></div>
 <button className="feedLikes" disabled={!user} aria-label={item.isLiked?'Отменить лайк':'Поставить лайк'} onClick={()=>void dispatch(likeSensitivityCalculation({id:item.id,value:item.isLiked?0:1}))}>{item.isLiked?'♥':'♡'}<small>{item.likesCount??0}</small></button>
 <Button aria-label="Следующий расчёт" onClick={()=>navigate(`/feed/${item.id}?next=true`)}>→</Button></aside></div></article>;
}
