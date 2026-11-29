import React from 'react';
import { registerSW } from 'virtual:pwa-register';
if (import.meta.env.PROD) registerSW({ immediate: true });
import ReactDOM from 'react-dom/client';
import {Provider} from 'react-redux';
import {createBrowserRouter,RouterProvider,Navigate} from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './MobileApp.css';
import {store} from './store/sensitivityStore';
import {AppLayout} from './AppLayout';
import {ServicesPage} from './pages/ServicesPage';
import {DetailPage} from './pages/DetailPage';
import {AuthPage} from './pages/AuthPage';
import {AddPage} from './pages/AddPage';
const router=createBrowserRouter([{element:<AppLayout/>,children:[
 {path:'/services',element:<ServicesPage/>},{path:'/feed',element:<DetailPage/>},{path:'/feed/:id',element:<DetailPage/>},
 {path:'/auth',element:<AuthPage/>},{path:'/add',element:<AddPage/>},{path:'*',element:<Navigate to="/services" replace/>},
]}], { basename: import.meta.env.BASE_URL });
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><Provider store={store}><RouterProvider router={router}/></Provider></React.StrictMode>);
