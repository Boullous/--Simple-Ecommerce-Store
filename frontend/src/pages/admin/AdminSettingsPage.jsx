import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractApiError } from '../../services/api';
import { useSettings } from '../../hooks/useSettings';
import { useToast } from '../../hooks/useToast';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function AdminSettingsPage() {
  const { settings, setSettings } = useSettings();
  const toast = useToast();

  const [form, setForm] = useState({
    store_name: settings.store_name || 'ShopNow',
    shipping_fee: String(settings.shipping_fee ?? 30),
    contact_email: settings.contact_email || '',
    contact_phone: settings.contact_phone || '',
    contact_address: settings.contact_address || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      store_name: settings.store_name || 'ShopNow',
      shipping_fee: String(settings.shipping_fee ?? 30),
      contact_email: settings.contact_email || '',
      contact_phone: settings.contact_phone || '',
      contact_address: settings.contact_address || '',
    });
  }, [settings]);

  const validate = () => {
    const errs = {};
    if (!form.store_name.trim()) errs.store_name = 'Nom requis.';
    const fee = Number(form.shipping_fee);
    if (form.shipping_fee === '' || Number.isNaN(fee) || fee < 0) {
      errs.shipping_fee = 'Les frais de livraison doivent être positifs ou nuls.';
    }
    if (!form.contact_email.trim() || !/^\S+@\S+\.\S+$/.test(form.contact_email.trim())) {
      errs.contact_email = 'E-mail invalide.';
    }
    if (!form.contact_phone.trim()) errs.contact_phone = 'Téléphone requis.';
    if (!form.contact_address.trim()) errs.contact_address = 'Adresse requise.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const updated = await adminService.updateSettings({
        store_name: form.store_name.trim(),
        shipping_fee: Number(form.shipping_fee),
        contact_email: form.contact_email.trim(),
        contact_phone: form.contact_phone.trim(),
        contact_address: form.contact_address.trim(),
      });
      setSettings(updated);
      toast.success('Paramètres de la boutique enregistrés.');
    } catch (err) {
      toast.error(extractApiError(err, 'Erreur lors de la sauvegarde.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Paramètres de la boutique</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          Configurez les frais de livraison ({settings.currency}) et les coordonnées de contact
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nom de la boutique"
              name="store_name"
              required
              value={form.store_name}
              onChange={(e) => setForm((f) => ({ ...f, store_name: e.target.value }))}
              error={errors.store_name}
            />

            <Input
              label={`Frais de livraison (${settings.currency})`}
              name="shipping_fee"
              type="number"
              min="0"
              step="0.01"
              required
              value={form.shipping_fee}
              onChange={(e) => setForm((f) => ({ ...f, shipping_fee: e.target.value }))}
              error={errors.shipping_fee}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="E-mail de contact"
              name="contact_email"
              type="email"
              required
              value={form.contact_email}
              onChange={(e) => setForm((f) => ({ ...f, contact_email: e.target.value }))}
              error={errors.contact_email}
            />

            <Input
              label="Téléphone de contact"
              name="contact_phone"
              required
              value={form.contact_phone}
              onChange={(e) => setForm((f) => ({ ...f, contact_phone: e.target.value }))}
              error={errors.contact_phone}
            />
          </div>

          <Input
            label="Adresse de la boutique"
            name="contact_address"
            required
            value={form.contact_address}
            onChange={(e) => setForm((f) => ({ ...f, contact_address: e.target.value }))}
            error={errors.contact_address}
          />

          <div className="pt-2">
            <Button type="submit" loading={saving}>
              <Save className="w-4 h-4" />
              Enregistrer les paramètres
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
