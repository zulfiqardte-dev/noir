export type Product={id:number;name:string;category:string;price:number;oldPrice?:number;rating:number;reviews:number;tag?:string;image:string;description:string;hidden?:boolean};
export type Settings={whatsapp:string;email:string;announcement:string;heroText:string};
export type Store={products:Product[];settings:Settings};

export const defaults:Store={
 settings:{whatsapp:'923446020130',email:'zulfiqardte@gmail.com',announcement:'COMPLIMENTARY DELIVERY ON ORDERS OVER Rs. 8,000 ✦ CURATED TECH. ELEVATED EVERYDAY.',heroText:'Thoughtful essentials. Exceptional details. Discover accessories that make every day feel a little more effortless.'},
 products:[
 {id:1,name:'AeroPods Pro 2',category:'Audio',price:8490,oldPrice:10990,rating:4.9,reviews:128,tag:'BESTSELLER',image:'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85',description:'Immersive active noise cancellation, crystal-clear calls and a compact charging case.'},
 {id:2,name:'Studio Wireless',category:'Audio',price:12490,oldPrice:15990,rating:4.8,reviews:86,tag:'−22%',image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',description:'Rich, balanced sound in a lightweight over-ear design made for all-day listening.'},
 {id:3,name:'MagCharge 30W',category:'Charging',price:4990,rating:4.7,reviews:64,tag:'NEW',image:'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=85',description:'Fast, efficient wireless charging with a refined magnetic connection.'},
 {id:4,name:'PowerCore 20K',category:'Power',price:6990,oldPrice:7990,rating:4.8,reviews:112,image:'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=85',description:'High-capacity portable power with fast output and intelligent delivery.'},
 {id:5,name:'Flex USB-C Cable',category:'Charging',price:1490,rating:4.6,reviews:203,image:'https://images.unsplash.com/photo-1615526675159-e248c3021d3f?auto=format&fit=crop&w=900&q=85',description:'A durable braided cable for reliable everyday fast charging.'},
 {id:6,name:'Luxe Clear Case',category:'Protection',price:2190,oldPrice:2790,rating:4.7,reviews:91,image:'https://images.unsplash.com/photo-1601593346740-925612772716?auto=format&fit=crop&w=900&q=85',description:'A slim, shock-absorbing transparent case.'},
 {id:7,name:'Pulse Mini Speaker',category:'Audio',price:5990,rating:4.8,reviews:57,tag:'POPULAR',image:'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85',description:'Portable, room-filling sound with impressive battery life.'},
 {id:8,name:'Active Smartwatch',category:'Wearables',price:9990,oldPrice:12990,rating:4.7,reviews:74,image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',description:'A versatile smart companion for notifications and everyday movement.'},
 {id:9,name:'Arc Phone Stand',category:'Gadgets',price:1890,rating:4.6,reviews:39,image:'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=900&q=85',description:'A minimal adjustable stand for calls, streaming and hands-free use.'},
 {id:10,name:'Sonic Wired Earphones',category:'Audio',price:1290,rating:4.5,reviews:168,image:'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&q=85',description:'Comfortable in-ear fit and dependable sound.'},
 {id:11,name:'Shield Glass 9H',category:'Protection',price:990,rating:4.6,reviews:241,image:'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&w=900&q=85',description:'Precision-fit tempered glass protection.'},
 {id:12,name:'Dual Port Adapter',category:'Charging',price:3290,oldPrice:3990,rating:4.8,reviews:95,image:'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=85',description:'Compact dual-port charging with intelligent fast-charge technology.'}
]
};

const LS='noir-store',TK='noir-token';
// Local-mode fallback only (used when no server.js is running, e.g. on a static host). Change it, and prefer running server.js.
const LOCAL_EMAIL='zulfiqardte@gmail.com',LOCAL_PASS='noir@2026';

export async function loadStore():Promise<{store:Store;server:boolean}>{
 try{
  const r=await fetch('/api/store');
  if(!r.ok||!(r.headers.get('content-type')||'').includes('json'))throw 0;
  const j=await r.json();
  return{store:j&&j.products?j:defaults,server:true};
 }catch{
  try{const s=localStorage.getItem(LS);if(s)return{store:JSON.parse(s),server:false}}catch{}
  return{store:defaults,server:false};
 }
}
export const isAuthed=()=>!!sessionStorage.getItem(TK);
export const logout=()=>sessionStorage.removeItem(TK);
export async function login(email:string,password:string,server:boolean){
 if(server){
  const r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
  if(!r.ok)return false;
  sessionStorage.setItem(TK,(await r.json()).token);return true;
 }
 if(email.trim().toLowerCase()===LOCAL_EMAIL&&password===LOCAL_PASS){sessionStorage.setItem(TK,'local');return true}
 return false;
}
export async function saveStore(s:Store,server:boolean){
 if(server){
  const r=await fetch('/api/store',{method:'PUT',headers:{'Content-Type':'application/json',Authorization:'Bearer '+sessionStorage.getItem(TK)},body:JSON.stringify(s)});
  if(!r.ok)throw new Error(r.status===401?'Session expired — please log in again.':'Could not save.');
  return;
 }
 localStorage.setItem(LS,JSON.stringify(s));
}
export const waLink=(number:string,text:string)=>'https://wa.me/'+number.replace(/\D/g,'')+'?text='+encodeURIComponent(text);
