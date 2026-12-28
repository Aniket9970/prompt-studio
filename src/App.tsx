import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { PromptsProvider } from './context/PromptsContext';
import { SubscriptionProvider } from './context/SubscriptionContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { BrowsePage } from './pages/BrowsePage';
import { PromptDetailsPage } from './pages/PromptDetailsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { AccountPage } from './pages/AccountPage';
import { CreatorPage } from './pages/CreatorPage';

export function App() {
  return (
    <ThemeProvider>
      <PromptsProvider>
        <SubscriptionProvider>
          <FavoritesProvider>
            <CartProvider>
              <Router>
                <ScrollToTop />
                <div className="min-h-screen flex flex-col bg-canvas text-ink transition-colors duration-300">
                  <Navbar />
                  <div className="flex-1">
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/browse" element={<BrowsePage />} />
                      <Route path="/prompt/:id" element={<PromptDetailsPage />} />
                      <Route path="/cart" element={<CartPage />} />
                      <Route path="/checkout" element={<CheckoutPage />} />
                      <Route path="/confirmation" element={<ConfirmationPage />} />
                      <Route path="/account" element={<AccountPage />} />
                      <Route path="/creator" element={<CreatorPage />} />
                    </Routes>
                  </div>
                  <Footer />
                </div>
              </Router>
            </CartProvider>
          </FavoritesProvider>
        </SubscriptionProvider>
      </PromptsProvider>
    </ThemeProvider>
  );
}

export default App;
