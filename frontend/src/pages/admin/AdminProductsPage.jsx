import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, Upload, Package } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { categoryService } from '../../services/categoryService';
import { extractApiError } from '../../services/api';
import { useSettings } from '../../hooks/useSettings';
import { useToast } from '../../hooks/useToast';
import { formatPrice, getStockMeta, resolveImageUrl } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import Pagination from '../../components/ui/Pagination';
import ProductImage from '../../components/products/ProductImage';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  stock: '',
  category_id: '',
  is_active: true,
  is_featured: false,
  image_url: '',
};

export default function AdminProductsPage() {
  const { settings } = useSettings();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getProducts({
        search: search.trim() || undefined,
        category: categoryFilter || undefined,
        page,
        limit: 10,
      });
      setProducts(res.products || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, totalItems: 0 });
    } catch (err) {
      toast.error(extractApiError(err, 'Erreur lors du chargement des produits.'));
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, page, toast]);

  useEffect(() => {
    categoryService
      .getCategories()
      .then((cats) => setCategories(cats || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
    });
    setImageFile(null);
    setImagePreview('');
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      category_id: String(product.category_id),
      is_active: Boolean(product.is_active),
      is_featured: Boolean(product.is_featured),
      image_url: product.image || '',
    });
    setImageFile(null);
    setImagePreview(resolveImageUrl(product.image) || '');
    setFormErrors({});
    setModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const validateForm = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      errs.name = 'Le nom du produit est obligatoire (min 2 caractères).';
    }
    if (!form.description.trim() || form.description.trim().length < 5) {
      errs.description = 'La description est obligatoire (min 5 caractères).';
    }
    const priceNum = Number(form.price);
    if (!form.price || Number.isNaN(priceNum) || priceNum <= 0) {
      errs.price = 'Le prix doit être strictement positif.';
    }
    const stockNum = Number(form.stock);
    if (form.stock === '' || Number.isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
      errs.stock = 'Le stock doit être un entier positif ou nul.';
    }
    if (!form.category_id) {
      errs.category_id = 'Veuillez sélectionner une catégorie.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('description', form.description.trim());
      formData.append('price', form.price);
      formData.append('stock', form.stock);
      formData.append('category_id', form.category_id);
      formData.append('is_active', form.is_active ? '1' : '0');
      formData.append('is_featured', form.is_featured ? '1' : '0');
      if (imageFile) {
        formData.append('image', imageFile);
      } else if (form.image_url.trim()) {
        formData.append('image_url', form.image_url.trim());
      }

      if (editingProduct) {
        await adminService.updateProduct(editingProduct.id, formData);
        toast.success('Produit mis à jour avec succès.');
      } else {
        await adminService.createProduct(formData);
        toast.success('Produit ajouté avec succès.');
      }

      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      toast.error(extractApiError(err, 'Erreur lors de l’enregistrement du produit.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminService.deleteProduct(deleteTarget.id);
      toast.success(`Produit "${deleteTarget.name}" supprimé.`);
      setDeleteTarget(null);
      fetchProducts();
    } catch (err) {
      toast.error(extractApiError(err, 'Impossible de supprimer ce produit.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Gestion des produits</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Ajoutez, modifiez ou supprimez vos articles et mettez à jour les stocks
          </p>
        </div>

        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          Nouveau produit
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Rechercher un produit..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div className="md:col-span-5">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card padding={false}>
        {loading ? (
          <Spinner label="Chargement des produits..." />
        ) : products.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            Aucun produit trouvé.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8FAFC] text-xs uppercase text-[#64748B] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Produit</th>
                  <th className="px-4 py-3.5 font-semibold">Catégorie</th>
                  <th className="px-4 py-3.5 font-semibold">Prix</th>
                  <th className="px-4 py-3.5 font-semibold">Stock</th>
                  <th className="px-4 py-3.5 font-semibold">Statut</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => {
                  const stockMeta = getStockMeta(product.stock);
                  return (
                    <tr key={product.id} className="hover:bg-[#F8FAFC]/80">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-10 rounded-lg bg-[#F8FAFC] border border-slate-200 overflow-hidden shrink-0">
                            <ProductImage src={product.image} alt={product.name} />
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <p className="font-semibold text-[#0F172A] truncate">{product.name}</p>
                            {Boolean(product.is_featured) && (
                              <span className="text-[11px] font-medium text-[#2563EB]">
                                En vedette
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[#64748B]">{product.category_name}</td>
                      <td className="px-4 py-3.5 font-semibold text-[#0F172A]">
                        {formatPrice(product.price, settings.currency)}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={stockMeta.variant}>
                          {product.stock} • {stockMeta.inStock ? 'Dispo' : 'Rupture'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={product.is_active ? 'success' : 'default'}>
                          {product.is_active ? 'Actif' : 'Masqué'}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            aria-label={`Modifier ${product.name}`}
                            className="p-2 rounded-lg text-slate-600 hover:text-[#2563EB] hover:bg-blue-50 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            aria-label={`Supprimer ${product.name}`}
                            className="p-2 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(next) => setPage(next)}
      />

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4" noValidate>
          <Input
            label="Nom du produit"
            name="name"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Catégorie"
              name="category_id"
              required
              value={form.category_id}
              onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
              error={formErrors.category_id}
            >
              <option value="">Sélectionner...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>

            <Input
              label={`Prix (${settings.currency})`}
              name="price"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              error={formErrors.price}
            />

            <Input
              label="Quantité en stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              required
              value={form.stock}
              onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
              error={formErrors.stock}
            />
          </div>

          <Textarea
            label="Description"
            name="description"
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            error={formErrors.description}
          />

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Image du produit (JPG, PNG, WEBP — max 3 Mo)
            </label>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Aperçu"
                  className="w-24 h-20 object-cover rounded-xl border border-slate-200 bg-[#F8FAFC]"
                />
              )}
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 text-sm font-medium text-[#0F172A] cursor-pointer">
                <Upload className="w-4 h-4 text-[#2563EB]" />
                {imageFile ? imageFile.name : 'Téléverser une image'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
              />
              Produit visible en boutique
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
                className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
              />
              Afficher en vedette (Accueil)
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={saving}>
              {editingProduct ? 'Enregistrer les modifications' : 'Créer le produit'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirmer la suppression"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-[#64748B] mb-6">
          Voulez-vous vraiment supprimer le produit{' '}
          <span className="font-semibold text-[#0F172A]">{deleteTarget?.name}</span> ?
          L’historique des commandes existantes sera conservé intact.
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
