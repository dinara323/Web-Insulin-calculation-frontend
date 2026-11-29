import { configureStore, createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import axios from 'axios';
import { Api } from '../api/generated/sensitivityCoefficientApi';
import { SERVICES_MOCK } from '../modules/mock';
import { filterQuery, presentService, InsulinService, SensitivityFilter } from '../modules/servicesApi';

export const MOCK_MODE = import.meta.env.VITE_DATA_MODE === 'mock';
export interface SensitivityUser { id: number; name: string; }
export const emptyFilter: SensitivityFilter = { name: '', ageRange: '' };
const authSlice = createSlice({ name: 'sensitivityAuth', initialState: { user: null as SensitivityUser | null, busy: false, error: '' }, reducers: {
  authStarted(s) { s.busy = true; s.error = ''; },
  authFinished(s, a: PayloadAction<SensitivityUser | null>) { s.user = a.payload; s.busy = false; s.error = ''; },
  authFailed(s,a: PayloadAction<string>) { s.busy = false; s.error = a.payload; },
}});
const filterSlice = createSlice({ name: 'sensitivityFilter', initialState: { ...emptyFilter }, reducers: {
  setFilter: (_s, a: PayloadAction<SensitivityFilter>) => a.payload,
  resetFilter: () => ({ ...emptyFilter }),
}});
export const {authStarted, authFinished, authFailed} = authSlice.actions;
export const {setFilter, resetFilter} = filterSlice.actions;
// This file is generated from the running NestJS Swagger schema; authentication deliberately uses separate handwritten Axios.
const sensitivityApi = new Api({ baseURL: '', withCredentials: true, timeout: 8000 });
export function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    return Array.isArray(message) ? message.join('. ') : typeof message === 'string' ? message : 'Сервис недоступен. Попробуйте ещё раз.';
  }
  return error instanceof Error ? error.message : 'Ошибка запроса';
}
function isUnavailable(error: unknown) {
  return axios.isAxiosError(error) && (!error.response || error.response.status >= 500);
}
type ThunkConfig = { state: RootState; rejectValue: string };
function guestMock(state: RootState, error: unknown) {
  return !state.auth.user && isUnavailable(error);
}
function mockList(filter: SensitivityFilter) {
  const q = filterQuery(filter);
  return SERVICES_MOCK.filter(x => (!q.name || x.name.toLowerCase().includes(q.name.toLowerCase())) &&
    (!q.ageFrom || (x.age ?? 0) >= q.ageFrom) && (!q.ageTo || (x.age ?? 0) <= q.ageTo));
}
export const loadSensitivityCalculations = createAsyncThunk<{items: InsulinService[]; source: 'api'|'mock'}, void, ThunkConfig>(
  'sensitivityCalculations/load', async (_, {getState,rejectWithValue}) => {
    const state = getState();
    if (MOCK_MODE) return {items: mockList(state.filters).map(presentService), source: 'mock'};
    try {
      const response = await sensitivityApi.api.servicesControllerGetServices(filterQuery(state.filters));
      return {items: (response.data as unknown as InsulinService[]).map(presentService), source: 'api'};
    } catch(e) { return rejectWithValue(errorMessage(e)); }
  });
export const loadSensitivityFeed = createAsyncThunk<{item: InsulinService; source:'api'|'mock'}, {id?:number;next?:boolean}, ThunkConfig>(
  'sensitivityCalculations/feed', async (query,{getState,rejectWithValue}) => {
    const state=getState();
    if (MOCK_MODE) {
      const cards=mockList(state.filters); const i=cards.findIndex(x=>x.id===query.id);
      const item=query.next ? cards[(i+1)%cards.length] : query.id ? cards.find(x=>x.id===query.id) : cards[0];
      return item ? {item:presentService(item),source:'mock'} : rejectWithValue('No calculations');
    }
    try { const r=await sensitivityApi.api.servicesControllerGetFeed(query); return {item:presentService(r.data as unknown as InsulinService),source:'api'}; }
    catch(e) {
      if (!MOCK_MODE) return rejectWithValue(errorMessage(e));
      const cards=mockList(state.filters); const index=cards.findIndex(x=>x.id===query.id);
      const item=query.next ? cards[(index+1)%cards.length] : query.id ? cards.find(x=>x.id===query.id) : cards[0];
      return item ? {item,source:'mock'} : rejectWithValue('Нет расчётов по выбранному фильтру');
    }
  });
export const loadSensitivityDraft = createAsyncThunk<InsulinService|null,void,ThunkConfig>('sensitivityCalculations/draft',async(_,{getState,rejectWithValue})=>{
  if (!getState().auth.user) return rejectWithValue('Войдите в аккаунт');
  try { const r=await sensitivityApi.api.servicesControllerGetDraft(); return r.data ? presentService(r.data) : null; }
  catch(e) { return rejectWithValue(errorMessage(e)); }
});
export interface NewSensitivityCalculation { name:string;description:string;image?:File;video?:File; }
export const createSensitivityCalculation = createAsyncThunk<InsulinService,NewSensitivityCalculation,ThunkConfig>('sensitivityCalculations/create',async(data,{getState,rejectWithValue})=>{
  if (!getState().auth.user) return rejectWithValue('Войдите в аккаунт');
  try { const r=await sensitivityApi.api.servicesControllerCreate(data);return presentService(r.data); }
  catch(e) {return rejectWithValue(errorMessage(e));}
});
export const publishSensitivityCalculation = createAsyncThunk<InsulinService,{id:number;age:number;weight:number},ThunkConfig>('sensitivityCalculations/publish',async({id,...data},{getState,rejectWithValue})=>{
  if (!getState().auth.user) return rejectWithValue('Войдите в аккаунт');
  try {const r=await sensitivityApi.api.servicesControllerPublish(String(id),data);return presentService(r.data);}
  catch(e) {return rejectWithValue(errorMessage(e));}
});
export const deleteSensitivityCalculation = createAsyncThunk<number,number,ThunkConfig>('sensitivityCalculations/delete',async(id,{getState,rejectWithValue})=>{
  if (!getState().auth.user) return rejectWithValue('Войдите в аккаунт');
  try {await sensitivityApi.api.servicesControllerDelete(String(id));return id;}
  catch(e) {return rejectWithValue(errorMessage(e));}
});
export const likeSensitivityCalculation = createAsyncThunk<InsulinService,{id:number;value:0|1},ThunkConfig>('sensitivityCalculations/like',async({id,value},{getState,rejectWithValue})=>{
  if (!getState().auth.user) return rejectWithValue('Войдите в аккаунт');
  try {await sensitivityApi.api.servicesControllerSetLike(String(id),{value});const r=await sensitivityApi.api.servicesControllerGetFeed({id});return presentService(r.data as unknown as InsulinService);}
  catch(e) {return rejectWithValue(errorMessage(e));}
});
const thunks=[loadSensitivityCalculations,loadSensitivityFeed,loadSensitivityDraft,createSensitivityCalculation,publishSensitivityCalculation,deleteSensitivityCalculation,likeSensitivityCalculation];
const calculationsSlice=createSlice({name:'sensitivityCalculations',initialState:{
  items:[] as InsulinService[],feed:null as InsulinService|null,draft:null as InsulinService|null,
  source:'api' as 'api'|'mock',pending:0,error:'',
},reducers:{clearCalculationError(s){s.error='';}},extraReducers(builder){
  builder.addCase(loadSensitivityCalculations.fulfilled,(s,a)=>{s.items=a.payload.items;s.source=a.payload.source;});
  builder.addCase(loadSensitivityFeed.fulfilled,(s,a)=>{s.feed=a.payload.item;s.source=a.payload.source;});
  builder.addCase(loadSensitivityDraft.fulfilled,(s,a)=>{s.draft=a.payload;});
  builder.addCase(createSensitivityCalculation.fulfilled,(s,a)=>{s.draft=a.payload;});
  builder.addCase(publishSensitivityCalculation.fulfilled,(s,a)=>{s.draft=null;s.feed=a.payload;s.items.push(a.payload);});
  builder.addCase(deleteSensitivityCalculation.fulfilled,(s,a)=>{s.items=s.items.filter(x=>x.id!==a.payload);if(s.draft?.id===a.payload)s.draft=null;if(s.feed?.id===a.payload)s.feed=null;});
  builder.addCase(likeSensitivityCalculation.fulfilled,(s,a)=>{s.feed=a.payload;s.items=s.items.map(x=>x.id===a.payload.id?a.payload:x);});
  builder.addCase(authFinished,(s)=>{s.items=[];s.feed=null;s.draft=null;s.error='';});
  builder.addMatcher(a=>thunks.some(t=>t.pending.match(a)),s=>{s.pending++;s.error='';});
  builder.addMatcher(a=>thunks.some(t=>t.fulfilled.match(a)),s=>{s.pending=Math.max(0,s.pending-1);});
  builder.addMatcher(a=>thunks.some(t=>t.rejected.match(a)),(s,a)=>{s.pending=Math.max(0,s.pending-1);s.error=(a as {payload?:string}).payload||'Не удалось выполнить запрос';});
}});
export const {clearCalculationError}=calculationsSlice.actions;
// configureStore includes redux-thunk middleware and Redux DevTools.
// No persist, localStorage rehydration or /me request: F5 intentionally restores the guest UI, cookie remains in the browser.
export const store=configureStore({reducer:{auth:authSlice.reducer,filters:filterSlice.reducer,calculations:calculationsSlice.reducer}});
export type RootState=ReturnType<typeof store.getState>;
export type AppDispatch=typeof store.dispatch;
export const useAppDispatch=()=>useDispatch<AppDispatch>();
export const useAppSelector:TypedUseSelectorHook<RootState>=useSelector;
