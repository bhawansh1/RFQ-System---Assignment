import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import AuctionListing from './pages/AuctionListing';
import RFQDetails from './pages/RFQDetails';
import CreateRFQ from './pages/CreateRFQ';
import { Gavel } from 'lucide-react';

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav className="navbar">
          <Link to="/" className="nav-logo">
            <Gavel size={24} color="white" strokeWidth={2.5} />
            <span>GoCommet <span style={{color: 'rgba(255,255,255,0.8)', fontWeight: 500}}>Auction</span></span>
          </Link>
          <div className="nav-links">
            <Link to="/">Live Auctions</Link>
            <Link to="/create" className="btn btn-primary">Create RFQ</Link>
          </div>
        </nav>

        <main className="content">
          <Routes>
            <Route path="/" element={<AuctionListing />} />
            <Route path="/rfq/:id" element={<RFQDetails />} />
            <Route path="/create" element={<CreateRFQ />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
