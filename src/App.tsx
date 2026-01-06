import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import Home from './pages/Home';
import MenShop from './pages/MenShop';
import WomenShop from './pages/WomenShop';
import NotFound from './pages/NotFound';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCategories from './pages/admin/AdminCategories';
import AdminSiteSettings from './pages/admin/AdminSiteSettings';
import AdminGenderSections from './pages/admin/AdminGenderSections';
import AdminHomepage from './pages/admin/AdminHomepage';
import AdminFilters from './pages/admin/AdminFilters';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminWhatsApp from './pages/admin/AdminWhatsApp';
import AdminNavigation from './pages/admin/AdminNavigation';
import AdminBranding from './pages/admin/AdminBranding';
import AdminSEO from './pages/admin/AdminSEO';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <CartProvider>
        <TooltipProvider>
          <Toaster />
          <BrowserRouter>
            <ScrollToTop />
            <Navbar />
            <Routes>
              {/* New Fashion Platform Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/men" element={<MenShop />} />
              <Route path="/women" element={<WomenShop />} />
              
              {/* Legacy Routes - Keep for backward compatibility */}
              <Route path="/products" element={<Products />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              
              {/* Admin Routes */}
              <Route path="/admin-login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminDashboard />} />
              
              {/* Content Management */}
              <Route path="/admin/homepage" element={<AdminHomepage />} />
              <Route path="/admin/gender-sections" element={<AdminGenderSections />} />
              
              {/* Catalog */}
              <Route path="/admin/products" element={<AdminProducts />} />
              <Route path="/admin/categories" element={<AdminCategories />} />
              <Route path="/admin/filters" element={<AdminFilters />} />
              
              {/* Sales */}
              <Route path="/admin/orders" element={<AdminOrders />} />
              <Route path="/admin/customers" element={<AdminCustomers />} />
              
              {/* Settings */}
              <Route path="/admin/navigation" element={<AdminNavigation />} />
              <Route path="/admin/branding" element={<AdminBranding />} />
              <Route path="/admin/seo" element={<AdminSEO />} />
              <Route path="/admin/whatsapp" element={<AdminWhatsApp />} />
              <Route path="/admin/site-settings" element={<AdminSiteSettings />} />
              
              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </CartProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;