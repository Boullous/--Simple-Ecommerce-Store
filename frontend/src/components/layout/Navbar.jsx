import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Search,
  User,
  LogOut,
  Shield,
  Menu,
  X,
  ChevronDown,
  PackageCheck,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useSettings } from '../../hooks/useSettings';
import { useToast } from '../../hooks/useToast';
import { categoryService } from '../../services/categoryService';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { settings } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);

  useEffect(() => {
    categoryService
      .getCategories()
      .then((data) => setCategories(data || []))
      .catch(() => setCategories([]));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    toast.info('Vous avez été déconnecté.');
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#2563EB]' : 'text-[#0F172A] hover:text-[#2563EB]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[#0F172A]">
              {settings.store_name || 'ShopNow'}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            <NavLink to="/" end className={navLinkClass}>
              Accueil
            </NavLink>
            <NavLink to="/products" className={navLinkClass}>
              Produits
            </NavLink>

            {/* Categories Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCatDropdownOpen(true)}
              onMouseLeave={() => setCatDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCatDropdownOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-sm font-medium text-[#0F172A] hover:text-[#2563EB] transition-colors py-2"
              >
                Catégories
                <ChevronDown className="w-4 h-4" />
              </button>

              {catDropdownOpen && (
                <div className="absolute left-0 top-full w-64 bg-white rounded-2xl border border-slate-200 shadow-lg py-2 z-50">
                  <Link
                    to="/products"
                    onClick={() => setCatDropdownOpen(false)}
                    className="block px-4 py-2 text-sm font-medium text-[#2563EB] hover:bg-blue-50"
                  >
                    Toutes les catégories
                  </Link>
                  <div className="my-1 border-t border-slate-100" />
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/products?category=${cat.id}`}
                      onClick={() => setCatDropdownOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-sm text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#2563EB]"
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="text-xs text-[#64748B] ml-2">{cat.product_count}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Desktop Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un produit..."
                aria-label="Rechercher un produit"
                className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Cart Link */}
            <Link
              to="/cart"
              aria-label={`Panier (${itemCount} article(s))`}
              className="relative inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] border border-transparent hover:border-slate-200 transition-all"
            >
              <ShoppingCart className="w-5 h-5 text-[#0F172A]" />
              <span className="hidden sm:inline">Panier</span>
              {itemCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#2563EB] text-white text-xs font-semibold">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Auth Controls (Desktop) */}
            <div className="hidden lg:flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-50 text-[#2563EB] hover:bg-blue-100 transition-colors"
                    >
                      <Shield className="w-4 h-4" />
                      Administration
                    </Link>
                  )}
                  <Link
                    to="/my-orders"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    <PackageCheck className="w-4 h-4 text-[#64748B]" />
                    Mes commandes
                  </Link>
                  <Link
                    to="/profile"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    <User className="w-4 h-4 text-[#64748B]" />
                    <span className="max-w-[110px] truncate">{user.name}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Se déconnecter"
                    aria-label="Se déconnecter"
                    className="p-2 rounded-xl text-[#64748B] hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-3.5 py-2 rounded-xl text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 rounded-xl text-sm font-medium bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm transition-colors"
                  >
                    Inscription
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="lg:hidden p-2 rounded-xl text-[#0F172A] hover:bg-slate-100"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearch}>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un produit..."
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F8FAFC]"
              />
            </div>
          </form>

          <div className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Accueil
            </Link>
            <Link
              to="/products"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Tous les produits
            </Link>
            {categories.length > 0 && (
              <div className="pt-2 pb-1">
                <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                  Catégories
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/products?category=${cat.id}`}
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#0F172A] hover:bg-blue-50 hover:text-[#2563EB] truncate"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-xl text-sm font-semibold bg-blue-50 text-[#2563EB]"
                  >
                    Tableau de bord Admin
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-xl text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  Mon profil ({user.name})
                </Link>
                <Link
                  to="/my-orders"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-xl text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  Mes commandes
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-2 rounded-xl text-sm font-medium text-left text-red-600 hover:bg-red-50"
                >
                  Se déconnecter
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-3 py-2.5 rounded-xl text-sm font-medium border border-slate-200 text-[#0F172A]"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-3 py-2.5 rounded-xl text-sm font-medium bg-[#2563EB] text-white"
                >
                  Inscription
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
