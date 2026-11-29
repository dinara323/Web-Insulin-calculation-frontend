import { FormEvent,useEffect,useState } from 'react';
import { Button,Form } from 'react-bootstrap';
import { ServiceCard } from '../components/ServiceCard';
import {loadSensitivityCalculations,setFilter,emptyFilter,useAppDispatch,useAppSelector} from '../store/sensitivityStore';
export function ServicesPage(){
 const dispatch=useAppDispatch();const filters=useAppSelector(s=>s.filters);const {items,source}=useAppSelector(s=>s.calculations);const user=useAppSelector(s=>s.auth.user);
 const [name,setName]=useState(filters.name);const [range,setRange]=useState(filters.ageRange);
 useEffect(()=>{void dispatch(loadSensitivityCalculations());},[dispatch,user,filters]);
 useEffect(()=>{setName(filters.name);setRange(filters.ageRange);},[filters]);
 function search(e:FormEvent){e.preventDefault();if(name===filters.name&&range===filters.ageRange)void dispatch(loadSensitivityCalculations());else dispatch(setFilter({name,ageRange:range}));}
 return <section className="page"><Form className="ageFilter" onSubmit={search}>
 <label htmlFor="ageRange">Фильтр по возрасту</label><Form.Range id="ageRange" min={0} max={3} value={range||'0'} onChange={e=>setRange(e.target.value)}/>
 <div className="rangeLabels"><span>18–39</span><span>40–59</span><span>60–79</span><span>80+</span></div>
 <Form.Check className="allAges" label="Все возрасты" checked={range===''} onChange={e=>setRange(e.target.checked?'':'0')}/>
 <Form.Control aria-label="Название расчёта" placeholder="Название расчёта" value={name} onChange={e=>setName(e.target.value)}/>
 <Button type="submit">Показать</Button><Button type="button" onClick={()=>{setName('');setRange('');dispatch(setFilter({...emptyFilter}));}}>Сбросить</Button>
 </Form><p className="source" role="status">{source==='mock'?'Сервис недоступен · гостевой просмотр mock':user?`Создатель: ${user.name}`:'Гостевой просмотр'}</p>
 <div className="tileGrid">{items.map(item=><ServiceCard key={item.id} item={item}/>)}</div>{!items.length&&<p>Расчёты не найдены</p>}</section>;
}
