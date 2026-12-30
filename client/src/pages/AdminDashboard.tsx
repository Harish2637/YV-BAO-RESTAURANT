import { trpc } from "@/lib/trpc";
import { ArrowLeft, Check, ChevronDown, ImagePlus, KeyRound, LayoutDashboard, LogOut, Menu as MenuIcon, Pencil, Plus, Search, ShieldCheck, Trash2, Upload, UserRound, X } from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";

type FoodRow = {
  id: number;
  foodName: string;
  description: string;
  price: number;
  category: string;
  dietaryTag: "Veg" | "Non-Veg";
  imageUrl: string | null;
  availability: boolean;
};

type FormState = {
  foodName: string;
  description: string;
  price: string;
  category: string;
  dietaryTag: "Veg" | "Non-Veg";
  availability: boolean;
  imageData?: string;
};

const blankForm: FormState = { foodName: "", description: "", price: "", category: "Bao", dietaryTag: "Veg", availability: true };
const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;

async function cropImage(dataUrl: string, zoom: number, x: number, y: number) {
  const image = new Image();
  image.src = dataUrl;
  await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = reject; });
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 760;
  const scale = Math.max(canvas.width / image.width, canvas.height / image.height) * zoom;
  const width = image.width * scale;
  const height = image.height * scale;
  const left = (canvas.width - width) * (x / 100);
  const top = (canvas.height - height) * (y / 100);
  const context = canvas.getContext("2d");
  if (!context) return dataUrl;
  context.fillStyle = "#151318";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, left, top, width, height);
  return canvas.toDataURL("image/webp", 0.88);
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const ownerMe = trpc.owner.me.useQuery(undefined, { retry: false });
  const ownerLogout = trpc.owner.logout.useMutation({
    onSuccess: () => {
      utils.owner.me.setData(undefined, undefined);
      setLocation("/");
    },
  });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(blankForm);
  const [preview, setPreview] = useState("");
  const [imageZoom, setImageZoom] = useState(1);
  const [imageX, setImageX] = useState(50);
  const [imageY, setImageY] = useState(50);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsForm, setSettingsForm] = useState({ currentPassword: "", username: "", newPassword: "", confirmPassword: "" });
  const menuQuery = trpc.menu.list.useQuery({ search: search || undefined, category: category === "All" ? undefined : category }, { enabled: Boolean(ownerMe.data) });
  const createItem = trpc.menu.create.useMutation({ onSuccess: () => { utils.menu.list.invalidate(); closeEditor(); setNotice("Food item added to the live menu."); } });
  const updateItem = trpc.menu.update.useMutation({ onSuccess: () => { utils.menu.list.invalidate(); closeEditor(); setNotice("Food item updated across the website."); } });
  const deleteItem = trpc.menu.remove.useMutation({ onSuccess: () => { utils.menu.list.invalidate(); setNotice("Food item deleted."); } });
  const toggleItem = trpc.menu.toggleAvailability.useMutation({ onSuccess: () => utils.menu.list.invalidate() });
  const changeCredentials = trpc.owner.changeCredentials.useMutation({
    onSuccess: (result) => {
      utils.owner.me.setData(undefined, { username: result.username });
      setSettingsForm({ currentPassword: "", username: result.username, newPassword: "", confirmPassword: "" });
      setSettingsOpen(false);
      setNotice("Owner username and password updated successfully.");
    },
  });

  useEffect(() => {
    if (!ownerMe.isLoading && !ownerMe.data) setLocation("/admin/login");
  }, [ownerMe.data, ownerMe.isLoading, setLocation]);

  const rows = (menuQuery.data ?? []) as FoodRow[];
  const categories = useMemo(() => ["All", ...Array.from(new Set(rows.map((item) => item.category))).sort()], [rows]);
  const busy = createItem.isPending || updateItem.isPending;
  const allSelected = rows.length > 0 && rows.every((row) => selectedIds.includes(row.id));

  function closeEditor() {
    setEditorOpen(false);
    setEditingId(null);
    setForm(blankForm);
    setPreview("");
    setImageZoom(1);
    setImageX(50);
    setImageY(50);
    setErrorMessage("");
  }

  function openCreate() {
    setEditingId(null);
    setForm({ ...blankForm, category: category !== "All" ? category : "Bao" });
    setPreview("");
    setEditorOpen(true);
  }

  function openEdit(item: FoodRow) {
    setEditingId(item.id);
    setForm({ foodName: item.foodName, description: item.description, price: String(item.price), category: item.category, dietaryTag: item.dietaryTag, availability: item.availability });
    setPreview(item.imageUrl ?? "");
    setEditorOpen(true);
  }

  async function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setErrorMessage("Please choose an image file."); return; }
    if (file.size > 8 * 1024 * 1024) { setErrorMessage("Images must be 8 MB or smaller."); return; }
    const reader = new FileReader();
    reader.onload = () => { const value = String(reader.result); setPreview(value); setForm((current) => ({ ...current, imageData: value })); };
    reader.readAsDataURL(file);
  }

  async function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    try {
      const imageData = form.imageData ? await cropImage(form.imageData, imageZoom, imageX, imageY) : undefined;
      const payload = { ...form, price: Number(form.price), ...(imageData ? { imageData } : {}) };
      if (editingId) await updateItem.mutateAsync({ id: editingId, ...payload });
      else await createItem.mutateAsync(payload);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save this food item.");
    }
  }

  async function bulkAvailability(availability: boolean) {
    await Promise.all(selectedIds.map((id) => toggleItem.mutateAsync({ id, availability })));
    setSelectedIds([]);
    setNotice(`${selectedIds.length} item${selectedIds.length === 1 ? "" : "s"} updated.`);
  }

  function toggleSelected(id: number) {
    setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  function openSettings() {
    setSettingsForm({ currentPassword: "", username: ownerMe.data?.username ?? "", newPassword: "", confirmPassword: "" });
    setErrorMessage("");
    setSettingsOpen(true);
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    if (settingsForm.newPassword !== settingsForm.confirmPassword) { setErrorMessage("The new passwords do not match."); return; }
    try {
      await changeCredentials.mutateAsync({ currentPassword: settingsForm.currentPassword, username: settingsForm.username, newPassword: settingsForm.newPassword });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update owner credentials.");
    }
  }

  if (ownerMe.isLoading || (ownerMe.data && menuQuery.isLoading)) return <div className="admin-loading"><div className="owner-spinner" /> Loading owner workspace…</div>;

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-logo"><span className="brand-mark">YV</span><div><strong>YV Restaurant</strong><small>Owner workspace</small></div></div>
        <div className="admin-sidebar-section"><span>MANAGE</span><button className="admin-nav-item active"><LayoutDashboard size={17} /> Menu manager</button><button className="admin-nav-item" onClick={() => setLocation("/")}><MenuIcon size={17} /> View customer site</button><button className="admin-nav-item" onClick={openSettings}><KeyRound size={17} /> Owner settings</button></div>
        <div className="admin-sidebar-footer"><div className="admin-secure-chip"><ShieldCheck size={15} /><span>Private owner session</span></div><button className="admin-logout" onClick={() => ownerLogout.mutate()} disabled={ownerLogout.isPending}><LogOut size={15} /> {ownerLogout.isPending ? "Signing out…" : "Sign out"}</button></div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar"><div><p className="eyebrow">YV KITCHEN CONTROL</p><h1>Menu manager</h1><p>Keep every food name, price, category, image, and availability in sync with the customer site.</p></div><button className="primary-cta" onClick={openCreate}><Plus size={17} /> Add food item</button></header>
        <div className="admin-stats"><div><span>LIVE ITEMS</span><strong>{rows.length}</strong></div><div><span>CATEGORIES</span><strong>{Math.max(0, categories.length - 1)}</strong></div><div><span>AVAILABLE NOW</span><strong>{rows.filter((row) => row.availability).length}</strong></div><div><span>OWNER</span><strong>{ownerMe.data?.username ?? "Owner"}</strong></div></div>
        <div className="admin-toolbar"><label className="admin-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search food name or description…" /></label><label className="admin-select"><span>Category</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((value) => <option key={value}>{value}</option>)}</select><ChevronDown size={15} /></label>{selectedIds.length > 0 && <div className="admin-bulk"><span>{selectedIds.length} selected</span><button onClick={() => bulkAvailability(true)}><Check size={14} /> Make available</button><button onClick={() => bulkAvailability(false)}>Hide from site</button></div>}</div>
        {notice && <div className="admin-notice"><Check size={16} /> {notice}<button onClick={() => setNotice("")}><X size={14} /></button></div>}
        {menuQuery.isError && <div className="admin-error">{menuQuery.error.message}</div>}
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th><input type="checkbox" checked={allSelected} onChange={() => setSelectedIds(allSelected ? [] : rows.map((row) => row.id))} aria-label="Select all food items" /></th><th>FOOD ITEM</th><th>PRICE</th><th>CATEGORY</th><th>TYPE</th><th>AVAILABILITY</th><th /></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td><input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleSelected(item.id)} aria-label={`Select ${item.foodName}`} /></td><td><div className="admin-food-cell">{item.imageUrl ? <img src={item.imageUrl} alt="" /> : <span className="admin-image-placeholder"><ImagePlus size={17} /></span>}<div><strong>{item.foodName}</strong><small>{item.description}</small></div></div></td><td><b className="admin-price">{formatPrice(item.price)}</b></td><td><span className="admin-category-chip">{item.category}</span></td><td><span className={`admin-diet-chip ${item.dietaryTag === "Veg" ? "veg" : "nonveg"}`}>{item.dietaryTag}</span></td><td><button className={`availability-toggle ${item.availability ? "on" : "off"}`} onClick={() => toggleItem.mutate({ id: item.id, availability: !item.availability })}><i /> {item.availability ? "Available" : "Hidden"}</button></td><td><div className="admin-row-actions"><button onClick={() => openEdit(item)} aria-label={`Edit ${item.foodName}`}><Pencil size={15} /></button><button className="danger" onClick={() => { if (window.confirm(`Delete ${item.foodName}?`)) deleteItem.mutate({ id: item.id }); }} aria-label={`Delete ${item.foodName}`}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table>{rows.length === 0 && <div className="admin-empty"><Search size={25} /><strong>No food items found</strong><span>Try another search or add a new menu item.</span></div>}</div>
      </section>

      {editorOpen && <div className="admin-modal-backdrop" onClick={closeEditor}><section className="admin-editor" onClick={(event) => event.stopPropagation()}><header><div><p className="eyebrow">{editingId ? "EDIT LIVE ITEM" : "NEW LIVE ITEM"}</p><h2>{editingId ? "Refine this dish." : "Add a food item."}</h2></div><button onClick={closeEditor} aria-label="Close editor"><X /></button></header><form onSubmit={saveItem}><div className="admin-editor-grid"><div className="admin-editor-fields"><label>Food name<input value={form.foodName} onChange={(event) => setForm({ ...form, foodName: event.target.value })} placeholder="e.g. Tandoori Chicken Bao" required /></label><label>Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Short appetizing description" rows={4} required /></label><div className="admin-field-row"><label>Price (₹)<input type="number" min="0" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></label><label>Category<input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="Bao" required /></label></div><div className="admin-field-row"><label>Dietary tag<select value={form.dietaryTag} onChange={(event) => setForm({ ...form, dietaryTag: event.target.value as FormState["dietaryTag"] })}><option>Veg</option><option>Non-Veg</option></select></label><label className="admin-check-label"><input type="checkbox" checked={form.availability} onChange={(event) => setForm({ ...form, availability: event.target.checked })} /> Available on website</label></div></div><div className="admin-image-editor"><div className="admin-image-canvas">{preview ? <img src={preview} alt="Food preview" style={{ transform: `scale(${imageZoom})`, objectPosition: `${imageX}% ${imageY}%` }} /> : <div><ImagePlus size={30} /><span>Preview image</span></div>}</div><label className="upload-button"><Upload size={15} /> {preview ? "Replace image" : "Upload food image"}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImage} /></label>{preview && <div className="crop-controls"><label>Zoom <input type="range" min="1" max="2" step="0.05" value={imageZoom} onChange={(event) => setImageZoom(Number(event.target.value))} /></label><label>Horizontal position <input type="range" min="0" max="100" value={imageX} onChange={(event) => setImageX(Number(event.target.value))} /></label><label>Vertical position <input type="range" min="0" max="100" value={imageY} onChange={(event) => setImageY(Number(event.target.value))} /></label><small>Adjust the crop before saving. The customer card uses the full uploaded image inside its category design.</small></div>}</div></div>{errorMessage && <p className="admin-error" role="alert">{errorMessage}</p>}<footer><button type="button" className="secondary-cta" onClick={closeEditor}>Cancel</button><button type="submit" className="primary-cta" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Add to live menu"} <ArrowLeft size={15} className="rotate-180" /></button></footer></form></section></div>}
      {settingsOpen && <div className="admin-modal-backdrop" onClick={() => setSettingsOpen(false)}><section className="admin-editor admin-settings-editor" onClick={(event) => event.stopPropagation()}><header><div><p className="eyebrow">OWNER SETTINGS</p><h2>Secure your owner account.</h2></div><button onClick={() => setSettingsOpen(false)} aria-label="Close owner settings"><X /></button></header><form onSubmit={saveSettings}><div className="admin-editor-fields"><label><UserRound size={15} /> New username<input value={settingsForm.username} onChange={(event) => setSettingsForm({ ...settingsForm, username: event.target.value })} minLength={1} maxLength={80} required /></label><label><KeyRound size={15} /> Current password<input type="password" value={settingsForm.currentPassword} onChange={(event) => setSettingsForm({ ...settingsForm, currentPassword: event.target.value })} required /></label><label><KeyRound size={15} /> New password<input type="password" value={settingsForm.newPassword} onChange={(event) => setSettingsForm({ ...settingsForm, newPassword: event.target.value })} minLength={8} required /><small>Use at least 8 characters. You can change username, password, or both.</small></label><label><KeyRound size={15} /> Confirm new password<input type="password" value={settingsForm.confirmPassword} onChange={(event) => setSettingsForm({ ...settingsForm, confirmPassword: event.target.value })} minLength={8} required /></label></div>{errorMessage && <p className="admin-error" role="alert">{errorMessage}</p>}<footer><button type="button" className="secondary-cta" onClick={() => setSettingsOpen(false)}>Cancel</button><button type="submit" className="primary-cta" disabled={changeCredentials.isPending}>{changeCredentials.isPending ? "Updating…" : "Save credentials"} <Check size={15} /></button></footer></form></section></div>}
    </main>
  );
}
