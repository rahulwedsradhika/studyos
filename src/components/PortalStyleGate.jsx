import React,{useLayoutEffect,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {createPortalStyleLoader,needsPortalStyles} from '../services/portalStyles';
import PageLoader from './PageLoader';

const loadStyles=createPortalStyleLoader(document);
// The page is mounted straight away, only hidden, so its own file and data load at
// the same time as the styles. Once the styles are in, moving between pages never waits.
export default function PortalStyleGate({children}) {
  const {pathname}=useLocation();
  const [ready,setReady]=useState(false);
  const needed=needsPortalStyles(pathname);
  useLayoutEffect(()=>{
    let active=true;
    loadStyles(pathname).then(()=>{if(active&&needed)setReady(true);});
    return()=>{active=false;};
  },[pathname,needed]);
  const waiting=needed&&!ready;
  return <>
    {waiting&&<PageLoader label={pathname.startsWith('/admin')?'Opening your page':'Opening your classroom'}/>}
    <div style={{display:waiting?'none':'contents'}}>{children}</div>
  </>;
}
