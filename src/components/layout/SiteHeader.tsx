import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../../data/catalog';
import { useCategoriesQuery, useProductsQuery } from '../../hooks/useCatalog';
import { formatPaiseToINR } from '../../lib/money';
import { cn } from '../../lib/cn';
import { ProductVisual } from '../shared/ProductVisual';
import { BrandLogo } from '../ui/BrandLogo';
import { Container } from './Container';

export interface SiteHeaderProps {
  cartCount?: number;
  wishlistCount?: number;
  onSearchSubmit?: (query: string) => void;
  onOpenAccount?: () => void;
  onOpenWishlist?: () => void;
  onOpenCart?: () => void;
}

const DEFAULT_CATEGORY_LINKS = CATEGORIES.map((c) => ({
  label: c.name,
  slug: c.slug,
}));

export function formatCartBadgeCount(count: number): string {
  if (count <= 0) return '0';
  if (count > 99) return '99+';
  return String(count);
}

export function SiteHeader({
  cartCount = 0,
  wishlistCount = 0,
  onSearchSubmit,
  onOpenAccount,
  onOpenWishlist,
  onOpenCart,
}: SiteHeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: parentCategories = [] } = useCategoriesQuery(true);
  const categoryLinks = parentCategories.length
    ? parentCategories.filter((c) => !c.parentId).map((c) => ({ label: c.name, slug: c.slug }))
    : DEFAULT_CATEGORY_LINKS;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const qParam = new URLSearchParams(location.search).get('q') || '';
    setSearchValue(qParam);
  }, [location.search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchValue.trim());
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchValue]);

  const { data: liveSearchData, isFetching: liveSearching } = useProductsQuery(
    { q: debouncedSearch, limit: 6 },
    { enabled: searchOpen && debouncedSearch.length >= 2 },
  );
  const liveResults = liveSearchData?.products ?? [];

  useEffect(() => {
    setMobileMenuOpen(false);
    setCategoriesOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCategoriesOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setCategoriesOpen(false);
        setSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const hasCategoryQuery =
    location.pathname === '/shop' && Boolean(new URLSearchParams(location.search).get('category'));
  const isActivePath = (path: string) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/categories') {
      return location.pathname.startsWith('/categories') || hasCategoryQuery;
    }
    if (path === '/shop') {
      return location.pathname.startsWith('/shop') && !hasCategoryQuery;
    }
    return location.pathname.startsWith(path);
  };

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchValue.trim();
    if (!trimmed) {
      if (location.pathname === '/shop' && new URLSearchParams(location.search).has('q')) {
        navigate('/shop');
        setSearchOpen(false);
      }
      return;
    }
    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
    } else {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    }
    setSearchOpen(false);
  };

  const formattedCartCount = formatCartBadgeCount(cartCount);

  return (
    <header
      ref={searchContainerRef}
      className="sticky top-0 z-40 w-full bg-sv-bg/95 backdrop-blur-md border-b border-sv-border-subtle"
    >
      <Container>
        <div className="flex h-15 sm:h-16 items-center justify-between gap-2 sm:gap-4">
          {/* Left: Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex md:hidden h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg text-sv-offwhite hover:bg-sv-surface transition-colors cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link
              to="/"
              aria-label="Drop-O-Shop Home"
              className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sv-accent rounded-lg py-1"
            >
              <BrandLogo size="sm" />
            </Link>
          </div>

          {/* Center: Main Navigation (Desktop & Tablet/Laptop) */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium"
          >
            <Link
              to="/"
              className={cn(
                'relative py-1 whitespace-nowrap shrink-0 transition-colors',
                isActivePath('/')
                  ? 'text-sv-offwhite font-semibold'
                  : 'text-sv-muted hover:text-sv-offwhite'
              )}
            >
              Home
              {isActivePath('/') && (
                <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-sv-accent" />
              )}
            </Link>

            <Link
              to="/shop"
              className={cn(
                'relative py-1 whitespace-nowrap shrink-0 transition-colors',
                isActivePath('/shop')
                  ? 'text-sv-offwhite font-semibold'
                  : 'text-sv-muted hover:text-sv-offwhite'
              )}
            >
              Shop
              {isActivePath('/shop') && (
                <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-sv-accent" />
              )}
            </Link>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setCategoriesOpen((prev) => !prev)}
                aria-expanded={categoriesOpen}
                aria-haspopup="menu"
                className={cn(
                  'relative inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                  isActivePath('/categories')
                    ? 'text-sv-offwhite font-semibold'
                    : 'text-sv-muted hover:text-sv-offwhite'
                )}
              >
                <span>Categories</span>
                <ChevronDown
                  className={cn(
                    'h-3.5 w-3.5 transition-transform duration-150',
                    categoriesOpen && 'rotate-180'
                  )}
                />
                {isActivePath('/categories') && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-sv-accent" />
                )}
              </button>

              {categoriesOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full z-50 mt-3 w-64 max-h-[70vh] overflow-y-auto rounded-2xl bg-sv-surface border border-sv-border-strong p-2 shadow-xl"
                >
                  <Link
                    to="/categories"
                    role="menuitem"
                    className="block rounded-xl px-3 py-2 text-xs font-semibold text-sv-accent hover:bg-sv-card transition-colors"
                  >
                    All Categories ({categoryLinks.length})
                  </Link>
                  <div className="my-1 h-px bg-sv-border-subtle" />
                  {categoryLinks.map((cat) => (
                    <Link
                      key={cat.slug}
                      to={`/categories/${cat.slug}`}
                      role="menuitem"
                      className="block rounded-xl px-3 py-2 text-sm text-sv-offwhite hover:bg-sv-card transition-colors truncate"
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/trending"
              className={cn(
                'relative py-1 whitespace-nowrap shrink-0 transition-colors',
                isActivePath('/trending')
                  ? 'text-sv-offwhite font-semibold'
                  : 'text-sv-muted hover:text-sv-offwhite'
              )}
            >
              Deals
              {isActivePath('/trending') && (
                <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-sv-accent" />
              )}
            </Link>
          </nav>

          {/* Right: Utility Icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Toggle search"
              aria-expanded={searchOpen}
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-sv-offwhite/90 hover:bg-sv-surface hover:text-sv-accent transition-colors cursor-pointer"
            >
              <Search className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Account"
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-sv-offwhite/90 hover:bg-sv-surface hover:text-sv-accent transition-colors cursor-pointer"
            >
              <User className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Wishlist${wishlistCount > 0 ? ` (${wishlistCount} items)` : ''}`}
              className="relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-sv-offwhite/90 hover:bg-sv-surface hover:text-sv-accent transition-colors cursor-pointer"
            >
              <Heart className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.75} />
              {wishlistCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-sv-card border border-sv-border-strong px-1 text-[10px] font-bold text-sv-accent tabular-nums leading-none">
                  {wishlistCount > 99 ? '99+' : wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (onOpenCart) {
                  onOpenCart();
                } else {
                  navigate('/cart');
                }
              }}
              aria-label={`Shopping cart (${cartCount} items)`}
              className="relative inline-flex h-8 min-w-8 sm:h-9 sm:min-w-9 items-center justify-center rounded-full px-1.5 sm:px-2 text-sv-offwhite/90 hover:bg-sv-surface hover:text-sv-accent transition-colors cursor-pointer"
            >
              <ShoppingCart className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.75} />
              <span
                className={cn(
                  'absolute -right-0.5 -top-0.5 inline-flex h-[17px] min-w-[17px] sm:h-[18px] sm:min-w-[18px] items-center justify-center rounded-full px-1',
                  'bg-sv-accent text-sv-bg text-[10px] font-extrabold leading-none tabular-nums'
                )}
              >
                {formattedCartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-sv-border-subtle py-3">
            <form onSubmit={handleSearchFormSubmit} className="flex items-center gap-2 min-w-0">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sv-muted"
                  strokeWidth={1.75}
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search mops, lamps, bottles, electronics, beauty..."
                  className="h-10 w-full rounded-xl bg-sv-surface border border-sv-border-strong pl-10 pr-4 text-sm text-sv-offwhite placeholder:text-sv-muted/60 focus:outline-none focus:ring-2 focus:ring-sv-accent"
                />
              </div>
              <button
                type="submit"
                className="h-10 rounded-xl bg-sv-offwhite px-3 sm:px-4 text-xs font-semibold text-sv-bg hover:bg-sv-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sv-surface text-sv-muted hover:text-sv-offwhite border border-sv-border-subtle cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            {debouncedSearch.length >= 2 && (
              <div className="mt-2.5 rounded-2xl bg-sv-surface border border-sv-border-strong shadow-2xl overflow-hidden">
                {liveSearching && liveResults.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-sv-muted">Searching products...</p>
                ) : liveResults.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-sv-muted">
                    No products found for &ldquo;{debouncedSearch}&rdquo;.
                  </p>
                ) : (
                  <div className="divide-y divide-sv-border-subtle">
                    {liveResults.map((prod) => (
                      <Link
                        key={prod.id}
                        to={`/product/${prod.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-sv-card transition-colors"
                      >
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-sv-border-subtle">
                          <ProductVisual
                            imageSrc={prod.imageSrc}
                            visualType={prod.visualType}
                            alt={prod.title}
                            fit="contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-sv-offwhite truncate">
                            {prod.title}
                          </p>
                          <p className="text-[11px] text-sv-muted truncate">
                            {prod.subcategory || prod.categoryName}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-sv-accent tabular-nums shrink-0">
                          {formatPaiseToINR(prod.pricePaise)}
                        </span>
                      </Link>
                    ))}
                    <Link
                      to={`/shop?q=${encodeURIComponent(debouncedSearch)}`}
                      onClick={() => setSearchOpen(false)}
                      className="block px-4 py-2.5 text-center text-xs font-semibold text-sv-accent hover:bg-sv-card transition-colors"
                    >
                      View all {liveSearchData?.total ?? liveResults.length} results for &ldquo;{debouncedSearch}&rdquo;
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-sv-border-subtle py-4 space-y-1"
          >
            <Link
              to="/"
              className={cn(
                'block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActivePath('/')
                  ? 'bg-sv-surface text-sv-accent font-semibold'
                  : 'text-sv-offwhite hover:bg-sv-surface'
              )}
            >
              Home
            </Link>
            <Link
              to="/shop"
              className={cn(
                'block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActivePath('/shop')
                  ? 'bg-sv-surface text-sv-accent font-semibold'
                  : 'text-sv-offwhite hover:bg-sv-surface'
              )}
            >
              Shop
            </Link>
            <Link
              to="/categories"
              className={cn(
                'block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActivePath('/categories')
                  ? 'bg-sv-surface text-sv-accent font-semibold'
                  : 'text-sv-offwhite hover:bg-sv-surface'
              )}
            >
              Categories
            </Link>
            <Link
              to="/trending"
              className={cn(
                'block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActivePath('/trending')
                  ? 'bg-sv-surface text-sv-accent font-semibold'
                  : 'text-sv-offwhite hover:bg-sv-surface'
              )}
            >
              Deals
            </Link>
            <Link
              to="/cart"
              className={cn(
                'flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActivePath('/cart')
                  ? 'bg-sv-surface text-sv-accent font-semibold'
                  : 'text-sv-offwhite hover:bg-sv-surface'
              )}
            >
              <span>Your Cart</span>
              <span className="rounded-full bg-sv-accent px-2 py-0.5 text-xs font-bold text-sv-bg tabular-nums">
                {formattedCartCount}
              </span>
            </Link>
          </nav>
        )}
      </Container>
    </header>
  );
}
