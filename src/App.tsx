import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { PromptsProvider } from './context/PromptsContext';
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
    <PromptsProvider>
      <FavoritesProvider>
        <CartProvider>
          <Router>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-[#FFFEFB]">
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
    </PromptsProvider>
  );
}

export default App;
