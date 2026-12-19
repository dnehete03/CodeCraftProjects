import { RouterProvider } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { router } from './routes';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { WishlistProvider } from './contexts/WishlistContext';
import { SidebarProvider } from './contexts/SidebarContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { GlobalToast } from './components/ui/GlobalToast';
import { OfflineBanner } from './components/common/OfflineBanner';
import { PWAInstallPrompt } from './components/common/PWAInstallPrompt';

const HelmetProviderComponent = HelmetProvider as any;

function App() {
  return (
    <ErrorBoundary>
      <HelmetProviderComponent>
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <SidebarProvider>
                  <OfflineBanner />
                  <GlobalToast />
                  <PWAInstallPrompt />
                  <RouterProvider router={router} />
                </SidebarProvider>
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </HelmetProviderComponent>
    </ErrorBoundary>
  );
}

export default App;
