import { useCallback, useEffect, useRef, useState } from 'react';
import AOS from 'aos';
import { AdminPanel } from './components/AdminPanel';
import { BlogModal } from './components/BlogModal';
import { BlogSection } from './components/BlogSection';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductModal } from './components/ProductModal';
import { RepairBookingSection } from './components/RepairBookingSection';
import { ServiceProcess } from './components/ServiceProcess';
import { SupportRobotWidget } from './components/SupportRobotWidget';
import { TestimonialsAndFaq } from './components/TestimonialsAndFaq';
import { Toast } from './components/Toast';
import { BLOG_POSTS } from './data/seed';
import { useAppStore } from './store/useAppStore';
import type { AppView, BlogPost, Product, ToastMessage } from './types';

export default function App() {
  const store = useAppStore();
  const [activeView, setActiveView] = useState<AppView>('storefront');
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    AOS.init({
      duration: 600,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
      disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
  }, []);

  useEffect(() => {
    if (activeView === 'storefront') {
      const timer = window.setTimeout(() => AOS.refresh(), 100);
      return () => window.clearTimeout(timer);
    }
  }, [activeView]);

  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: String(Date.now()), type, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  const handleJumpToSection = useCallback(
    (sectionId: string) => {
      if (activeView !== 'storefront') {
        setActiveView('storefront');
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [activeView]
  );

  const handleAddToCart = useCallback(
    (product: Product, quantity = 1) => {
      if (product.stock <= 0) {
        notify('error', 'موجودی این محصول به پایان رسیده است.');
        return;
      }
      store.addToCart(product.id, quantity);
      notify('success', `«${product.name}» به سبد خرید اضافه شد.`);
    },
    [notify, store]
  );

  if (activeView === 'admin') {
    return (
      <>
        <AdminPanel
          theme={store.theme}
          onToggleTheme={store.toggleTheme}
          onBackToStore={() => {
            setActiveView('storefront');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          isAuthenticated={store.isAdminAuthenticated}
          onAuthenticate={store.setIsAdminAuthenticated}
          products={store.products}
          orders={store.orders}
          repairs={store.repairs}
          onUpdateOrderStatus={store.updateOrderStatus}
          onDeleteOrder={store.deleteOrder}
          onUpdateRepairStatus={store.updateRepairStatus}
          onUpdateRepairNote={store.updateRepairNote}
          onDeleteRepair={store.deleteRepair}
          onAddProduct={store.addProduct}
          onUpdateProduct={store.updateProduct}
          onDeleteProduct={store.deleteProduct}
          onNotify={notify}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar
        theme={store.theme}
        onToggleTheme={store.toggleTheme}
        cartCount={store.cartCount}
        onOpenCart={() => setCartOpen(true)}
        activeView={activeView}
        onNavigateView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onJumpToSection={handleJumpToSection}
      />

      <main className="flex-1">
        <Hero
          theme={store.theme}
          onGoToRepair={() => handleJumpToSection('repair')}
          onGoToCatalog={() => handleJumpToSection('catalog')}
        />

        <ProductCatalog
          products={store.products}
          onAddToCart={(product) => handleAddToCart(product, 1)}
          onSelectProduct={(product) => setSelectedProduct(product)}
        />

        <ServiceProcess onGoToRepair={() => handleJumpToSection('repair')} />

        <RepairBookingSection
          onSubmitRepair={store.createRepairRequest}
          onNotify={notify}
        />

        <BlogSection posts={BLOG_POSTS} onSelectPost={(post) => setSelectedPost(post)} />

        <TestimonialsAndFaq />
      </main>

      <Footer
        onNavigateView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onJumpToSection={handleJumpToSection}
      />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <BlogModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
        onGoToRepair={() => handleJumpToSection('repair')}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={store.cart}
        products={store.products}
        onUpdateQuantity={store.updateCartQuantity}
        onRemoveItem={store.removeFromCart}
        onCreateOrder={store.createOrder}
        onNotify={notify}
      />

      <SupportRobotWidget onJumpToSection={handleJumpToSection} />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
