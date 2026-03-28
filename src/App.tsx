import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { AudioProvider } from './contexts/AudioContext';
import { Navbar } from './components/Navbar';
import { AudioPlayer } from './components/AudioPlayer';
import { Home } from './pages/Home';
import { Store } from './pages/Store';
import { Cart } from './pages/Cart';
import { Dashboard } from './pages/Dashboard';
import { Admin } from './pages/Admin';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AudioProvider>
          <Router>
            <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black">
              <Navbar />
              <main>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/store" element={<Store />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/admin" element={<Admin />} />
                </Routes>
              </main>
              <AudioPlayer />
            </div>
          </Router>
        </AudioProvider>
      </CartProvider>
    </AuthProvider>
  );
}
