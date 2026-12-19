import { useCallback, useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Tags } from 'lucide-react';
import { categoryService } from '../../services/categoryService';
import { adminService } from '../../services/adminService';
import { extractApiError } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';

export default function AdminCategoriesPage() {
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await categoryService.getCategories();
      setCategories(data || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Erreur lors du chargement des catégories.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '' });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, description: cat.description || '' });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.name.trim().length < 2) {
      setFormError('Le nom de la catégorie est obligatoire (min 2 caractères).');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
      };
      if (editing) {
        await adminService.updateCategory(editing.id, payload);
        toast.success('Catégorie mise à jour.');
      } else {
        await adminService.createCategory(payload);
        toast.success('Catégorie créée.');
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(extractApiError(err, 'Erreur lors de l’enregistrement.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminService.deleteCategory(deleteTarget.id);
      toast.success(`Catégorie "${deleteTarget.name}" supprimée.`);
      setDeleteTarget(null);
      loadCategories();
    } catch (err) {
      toast.error(extractApiError(err, 'Impossible de supprimer cette catégorie.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Gestion des catégories</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Organisez les rayons de votre boutique ShopNow
          </p>
        </div>

        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Nouvelle catégorie
        </Button>
      </div>

      <Card padding={false}>
        {loading ? (
          <Spinner label="Chargement des catégories..." />
        ) : categories.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            <Tags className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            Aucune catégorie enregistrée.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8FAFC] text-xs uppercase text-[#64748B] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Nom</th>
                  <th className="px-4 py-3.5 font-semibold">Description</th>
                  <th className="px-4 py-3.5 font-semibold">Produits</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#F8FAFC]/80">
                    <td className="px-6 py-4 font-semibold text-[#0F172A]">{cat.name}</td>
                    <td className="px-4 py-4 text-[#64748B] max-w-md truncate">
                      {cat.description || '—'}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant="primary">{cat.product_count} produit(s)</Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          aria-label={`Modifier ${cat.name}`}
                          className="p-2 rounded-lg text-slate-600 hover:text-[#2563EB] hover:bg-blue-50"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          aria-label={`Supprimer ${cat.name}`}
                          className="p-2 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          <Input
            label="Nom de la catégorie"
            name="name"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formError}
          />

          <Textarea
            label="Description (optionnelle)"
            name="description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={saving}>
              Enregistrer
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Supprimer la catégorie"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-[#64748B] mb-6">
          Voulez-vous supprimer la catégorie{' '}
          <span className="font-semibold text-[#0F172A]">{deleteTarget?.name}</span> ? Les
          catégories contenant encore des produits ne peuvent pas être supprimées.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            Annuler
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Supprimer
          </Button>
        </div>
      </Modal>
    </div>
  );
}
