import { useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, LogOut, ArrowLeft, Upload } from 'lucide-react';
import { Product, Store, isAuthed, login, logout } from './store';

const blank = (): Product => ({ id: Date.now(), name: '', category: '', price: 0, rating: 4.8, reviews: 0, image: '', description: '' });

function resize(file: File): Promise<string> {
 return new Promise((ok, no) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
   const s = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
   c.width = img.width * s; c.height = img.height * s;
   c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
   URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.85));
  };
  img.onerror = () => no(new Error('Could not read image')); img.src = url;
 });
}

export default function Admin({ store, server, onSave }: { store: Store; server: boolean; onSave: (s: Store) => Promise<void> }) {
 const [authed, setAuthed] = useState(isAuthed()), [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState('');
 const [tab, setTab] = useState<'products' | 'settings'>('products'), [edit, setEdit] = useState<Product | null>(null), [msg, setMsg] = useState('');
 const [settings, setSettings] = useState(store.settings);
 const flash = (m: string) => { setMsg(m); window.setTimeout(() => setMsg(''), 2500); };
 const commit = async (s: Store, ok: string) => { try { await onSave(s); flash(ok); } catch (e) { flash((e as Error).message); } };

 if (!authed) return <div className="ad-login"><form onSubmit={async e => { e.preventDefault(); setErr(''); (await login(email, pw, server)) ? setAuthed(true) : setErr('Wrong email or password.'); }}>
  <h2>NOIR Admin</h2><p>Sign in to manage your store.</p>
  <input type="email" required placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
  <input type="password" required placeholder="Password" value={pw} onChange={e => setPw(e.target.value)} />
  {err && <div className="ad-err">{err}</div>}
  <button className="checkout-btn">SIGN IN</button><a href="#home">← Back to store</a>
 </form></div>;

 const saveProduct = () => {
  const p = edit!; if (!p.name.trim() || !p.category.trim() || p.price <= 0) return flash('Name, category and price are required.');
  const clean = { ...p, name: p.name.trim(), category: p.category.trim(), oldPrice: p.oldPrice || undefined, tag: p.tag?.trim() || undefined };
  const exists = store.products.some(x => x.id === p.id);
  commit({ ...store, products: exists ? store.products.map(x => x.id === p.id ? clean : x) : [clean, ...store.products] }, 'Product saved');
  setEdit(null);
 };
 const set = <K extends keyof Product>(k: K, v: Product[K]) => setEdit(o => o && { ...o, [k]: v });
 const cats = [...new Set(store.products.map(p => p.category))];

 return <div className="ad-wrap">
  <div className="ad-top"><h2>NOIR Admin</h2><div><a href="#home" className="ad-link"><ArrowLeft size={14} /> View store</a><button className="ad-link" onClick={() => { logout(); setAuthed(false); }}><LogOut size={14} /> Log out</button></div></div>
  {!server && <div className="ad-warn">Local mode: changes are saved only in this browser. Run <b>npm start</b> (server.js) so customers see your changes.</div>}
  <div className="ad-tabs"><button className={tab === 'products' ? 'on' : ''} onClick={() => setTab('products')}>Products ({store.products.length})</button><button className={tab === 'settings' ? 'on' : ''} onClick={() => setTab('settings')}>Store settings</button></div>
  {tab === 'products' && <>
   <button className="primary-btn" onClick={() => setEdit(blank())}><Plus size={14} /> ADD PRODUCT</button>
   <div className="ad-list">{store.products.map(p => <div className={p.hidden ? 'ad-row dim' : 'ad-row'} key={p.id}>
    <img src={p.image} alt="" /><div className="ad-info"><b>{p.name}</b><span>{p.category} · Rs. {p.price.toLocaleString('en-PK')}{p.hidden ? ' · HIDDEN' : ''}</span></div>
    <button title={p.hidden ? 'Show' : 'Hide'} onClick={() => commit({ ...store, products: store.products.map(x => x.id === p.id ? { ...x, hidden: !x.hidden } : x) }, p.hidden ? 'Product visible' : 'Product hidden')}>{p.hidden ? <EyeOff size={16} /> : <Eye size={16} />}</button>
    <button title="Edit" onClick={() => setEdit({ ...p })}><Pencil size={16} /></button>
    <button title="Delete" onClick={() => confirm('Delete "' + p.name + '"?') && commit({ ...store, products: store.products.filter(x => x.id !== p.id) }, 'Product deleted')}><Trash2 size={16} /></button>
   </div>)}</div>
  </>}
  {tab === 'settings' && <div className="ad-form">
   <label>WhatsApp number (with country code)<input value={settings.whatsapp} onChange={e => setSettings({ ...settings, whatsapp: e.target.value })} placeholder="923446020130" /></label>
   <label>Contact email<input value={settings.email} onChange={e => setSettings({ ...settings, email: e.target.value })} /></label>
   <label>Announcement bar text<input value={settings.announcement} onChange={e => setSettings({ ...settings, announcement: e.target.value })} /></label>
   <label>Homepage intro text<textarea rows={3} value={settings.heroText} onChange={e => setSettings({ ...settings, heroText: e.target.value })} /></label>
   <button className="checkout-btn" onClick={() => commit({ ...store, settings }, 'Settings saved')}>SAVE SETTINGS</button>
  </div>}
  {edit && <><div className="overlay" onClick={() => setEdit(null)} /><div className="checkout-modal ad-form">
   <h3>{store.products.some(x => x.id === edit.id) ? 'Edit product' : 'Add product'}</h3>
   <label>Name<input value={edit.name} onChange={e => set('name', e.target.value)} /></label>
   <label>Category<input list="cats" value={edit.category} onChange={e => set('category', e.target.value)} placeholder="Pick or type a new one" /><datalist id="cats">{cats.map(c => <option key={c} value={c} />)}</datalist></label>
   <div className="ad-two"><label>Price (Rs.)<input type="number" min={0} value={edit.price || ''} onChange={e => set('price', +e.target.value)} /></label><label>Old price (optional)<input type="number" min={0} value={edit.oldPrice || ''} onChange={e => set('oldPrice', +e.target.value)} /></label></div>
   <div className="ad-two"><label>Rating (0–5)<input type="number" step="0.1" min={0} max={5} value={edit.rating} onChange={e => set('rating', +e.target.value)} /></label><label>Reviews count<input type="number" min={0} value={edit.reviews} onChange={e => set('reviews', +e.target.value)} /></label></div>
   <label>Tag (e.g. NEW, BESTSELLER)<input value={edit.tag || ''} onChange={e => set('tag', e.target.value)} /></label>
   <label>Image URL<input value={edit.image.startsWith('data:') ? '(uploaded image)' : edit.image} onChange={e => set('image', e.target.value)} /></label>
   <label className="ad-upload"><Upload size={14} /> Upload image from device<input type="file" accept="image/*" hidden onChange={async e => { const f = e.target.files?.[0]; if (f) try { set('image', await resize(f)); } catch { flash('Could not read that image.'); } }} /></label>
   {edit.image && <img className="ad-preview" src={edit.image} alt="" />}
   <label>Description<textarea rows={3} value={edit.description} onChange={e => set('description', e.target.value)} /></label>
   <button className="checkout-btn" onClick={saveProduct}>SAVE PRODUCT</button>
  </div></>}
  {msg && <div className="toast">{msg}</div>}
 </div>;
}
