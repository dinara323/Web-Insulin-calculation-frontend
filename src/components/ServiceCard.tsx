import { Card,Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ServiceImage } from './ServiceImage';
import { InsulinService } from '../modules/servicesApi';
import {deleteSensitivityCalculation,useAppDispatch,useAppSelector} from '../store/sensitivityStore';
export function ServiceCard({item}:{item:InsulinService}) {
 const dispatch=useAppDispatch();const user=useAppSelector(s=>s.auth.user);
 return <Card className="tileCard"><Link to={`/feed/${item.id}`}><ServiceImage className="cardImage" src={item.imageUrl} alt={item.name}/>
 <Card.Body><h2>{item.name}</h2><p className="card-text">Возраст: {item.age??'—'} лет</p><p className="card-text">Вес: {item.weight??'—'} кг</p><p className="card-text">КЧИ: {item.sensitivityCoefficient??'—'}</p><p className="card-text">♥ {item.likesCount??0}</p></Card.Body></Link>
 {!!user&&!!item.isCreator&&<Button className="themeButton deleteButton" onClick={()=>{if(window.confirm('Удалить этот расчёт?'))void dispatch(deleteSensitivityCalculation(item.id));}}>Удалить</Button>}</Card>;
}
