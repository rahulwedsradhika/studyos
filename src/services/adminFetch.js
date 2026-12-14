import { isTrustedFirstPartyApiUrl, resolveApiUrl } from './apiBase';

export function adminFetch(input,options={}) {
  const method=(options.method||(typeof input==='object'?input.method:'GET')||'GET').toUpperCase();
  const resolvedInput=resolveApiUrl(input,method);
  const url=new URL(typeof resolvedInput==='string'?resolvedInput:resolvedInput.url,window.location.href);
  const headers=new Headers(options.headers||(typeof input==='object'?input.headers:undefined));
  if(isTrustedFirstPartyApiUrl(url)){
    const token=localStorage.getItem('ayur_admin_token');if(token&&!headers.has('Authorization'))headers.set('Authorization','Bearer '+token);
  }
  return window.fetch(resolvedInput,{...options,headers});
}
