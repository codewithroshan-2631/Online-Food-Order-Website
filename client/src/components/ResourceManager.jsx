import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import Modal from './Modal';
import SafeImage from './SafeImage';
import Pagination from './Pagination';
import { PageLoader } from './Skeleton';

const toLocalInput = (d) => { if (!d) return ''; const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };
const idOf = (v) => (v && typeof v === 'object' ? v._id : v);

/**
 * Generic admin/owner CRUD screen.
 * fields:  [{ name, label, type: text|number|textarea|select|checkbox|image|datetime|email|password|tags, required, options, optionsFrom:{url,label,value}, help, createOnly }]
 * columns: [{ label, key?, render?(row), image? }]
 */
export default function ResourceManager({ title, base, fields, columns, canCreate = true, canEdit = true, canDelete = true, noun = 'item', listFilters }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null | {} (new) | row
  const [form, setForm] = useState({});
  const [files, setFiles] = useState({});
  const [options, setOptions] = useState({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(base, { params: { search, page, ...listFilters } });
      setRows(data.data); setMeta({ page: data.page, pages: data.pages, total: data.total });
    } catch (e) { toast.error(errMsg(e)); } finally { setLoading(false); }
  }, [base, search, page, listFilters]);

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  useEffect(() => {
    fields.filter((f) => f.optionsFrom).forEach(async (f) => {
      try {
        const { data } = await api.get(f.optionsFrom.url, { params: { limit: 100 } });
        setOptions((o) => ({ ...o, [f.name]: data.data.map((d) => ({ value: d._id, label: d[f.optionsFrom.label] || d.name })) }));
      } catch { /* ignore */ }
    });
  }, [fields]);

  const open = (row) => {
    const init = {};
    fields.forEach((f) => {
      const v = row?.[f.name];
      if (f.type === 'checkbox') init[f.name] = row ? !!v : f.default ?? true;
      else if (f.type === 'tags') init[f.name] = (v || []).join(', ');
      else if (f.type === 'datetime') init[f.name] = toLocalInput(v);
      else if (f.type === 'password') init[f.name] = '';
      else init[f.name] = v == null ? (f.default ?? '') : idOf(v);
    });
    setForm(init); setFiles({}); setEditing(row || {});
  };

  const save = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fields.forEach((f) => {
      if (f.createOnly && editing._id) return;
      if (f.type === 'image') { if (files[f.name]) fd.append(f.name, files[f.name]); return; }
      if (f.type === 'password' && !form[f.name]) return;
      if (f.type === 'datetime' && form[f.name]) return fd.append(f.name, new Date(form[f.name]).toISOString());
      fd.append(f.name, f.type === 'checkbox' ? String(!!form[f.name]) : form[f.name] ?? '');
    });
    setSaving(true);
    try {
      if (editing._id) await api.put(`${base}/${editing._id}`, fd); else await api.post(base, fd);
      toast.success(editing._id ? 'Updated successfully' : 'Created successfully');
      setEditing(null); load();
    } catch (err) { toast.error(errMsg(err)); } finally { setSaving(false); }
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete this ${noun}? This cannot be undone.`)) return;
    try { await api.delete(`${base}/${row._id}`); toast.success('Deleted'); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const input = (f) => {
    const common = { id: f.name, className: 'input', required: f.required && !(f.type === 'password' && editing?._id), value: form[f.name] ?? '', onChange: (e) => set(f.name, e.target.value) };
    switch (f.type) {
      case 'textarea': return <textarea rows={3} {...common} />;
      case 'select': return (
        <select {...common}>
          <option value="">Select…</option>
          {(f.options || options[f.name] || []).map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
        </select>
      );
      case 'checkbox': return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form[f.name]} onChange={(e) => set(f.name, e.target.checked)} className="h-4 w-4 accent-brand" /> {f.help || 'Yes'}</label>;
      case 'image': return (
        <div className="flex items-center gap-3">
          {(files[f.name] || form[f.name] || editing?.[f.name]) && <SafeImage src={files[f.name] ? URL.createObjectURL(files[f.name]) : editing?.[f.name]} className="h-14 w-14 rounded-lg" />}
          <input type="file" accept="image/*" onChange={(e) => setFiles((x) => ({ ...x, [f.name]: e.target.files[0] }))} className="text-xs" />
        </div>
      );
      case 'number': return <input type="number" step="any" min="0" {...common} />;
      case 'datetime': return <input type="datetime-local" {...common} />;
      default: return <input type={f.type || 'text'} placeholder={f.placeholder} {...common} />;
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-bold">{title} <span className="text-sm font-normal text-slate-500">({meta.total})</span></h2>
        <div className="relative ml-auto w-full max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        {canCreate && <button className="btn-primary" onClick={() => open(null)}><Plus size={16} /> Add {noun}</button>}
      </div>

      <div className="card overflow-x-auto">
        {loading ? <PageLoader /> : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>{columns.map((c) => <th key={c.label} className="px-4 py-3">{c.label}</th>)}{(canEdit || canDelete) && <th className="px-4 py-3 text-right">Actions</th>}</tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row._id} className="border-b border-slate-50 last:border-0 dark:border-slate-800/60">
                  {columns.map((c) => (
                    <td key={c.label} className="px-4 py-3 align-middle">
                      {c.image ? <SafeImage src={row[c.key]} className="h-10 w-10 rounded-lg" /> : c.render ? c.render(row) : String(row[c.key] ?? '—')}
                    </td>
                  ))}
                  {(canEdit || canDelete) && (
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {canEdit && <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700" onClick={() => open(row)} aria-label="Edit"><Pencil size={16} /></button>}
                      {canDelete && <button className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-slate-700" onClick={() => remove(row)} aria-label="Delete"><Trash2 size={16} /></button>}
                    </td>
                  )}
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={columns.length + 1} className="px-4 py-10 text-center text-slate-500">Nothing here yet.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={meta.page} pages={meta.pages} onChange={setPage} />

      <Modal open={!!editing} onClose={() => setEditing(null)} title={`${editing?._id ? 'Edit' : 'Add'} ${noun}`} wide>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          {fields.filter((f) => !(f.createOnly && editing?._id)).map((f) => (
            <div key={f.name} className={['textarea', 'image'].includes(f.type) ? 'sm:col-span-2' : ''}>
              {f.type !== 'checkbox' && <label htmlFor={f.name} className="label">{f.label}{f.required && ' *'}</label>}
              {f.type === 'checkbox' && <span className="label">{f.label}</span>}
              {input(f)}
              {f.help && f.type !== 'checkbox' && <p className="mt-1 text-xs text-slate-500">{f.help}</p>}
            </div>
          ))}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" className="btn-outline" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
