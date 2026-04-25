import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Clock, Tag, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

interface RFQ {
  id: string;
  name: string;
  currentCloseDate: string;
  forcedCloseDate: string;
  status: string;
  bids: any[];
}

export default function AuctionListing() {
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRfqs();
  }, []);

  const fetchRfqs = async () => {
    try {
      const res = await axios.get('/api/rfqs');
      setRfqs(res.data);
    } catch (err) {
      console.error('Error fetching RFQs:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading auctions...</div>;

  return (
    <div>
      <h1 className="title">Active British Auctions</h1>
      <div className="auction-grid">
        {rfqs.map((rfq) => (
          <div key={rfq.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem' }}>{rfq.name}</h2>
              <span className={`status-badge status-${rfq.status.toLowerCase().replace('_', '-')}`}>
                {rfq.status}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <Tag size={14} color="#3b82f6" />
                <span>Lowest Bid: 
                  <span style={{ color: 'var(--success)', fontWeight: 700, marginLeft: '0.5rem' }}>
                    {rfq.bids.length > 0 ? `$${rfq.bids[0].totalAmount}` : '---'}
                  </span>
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <Clock size={14} />
                <span>Closing: 
                  <span style={{ color: 'var(--text-main)', fontWeight: 500, marginLeft: '0.5rem' }}>
                    {format(new Date(rfq.currentCloseDate), 'MMM d, HH:mm')}
                  </span>
                </span>
              </div>
            </div>

            <Link to={`/rfq/${rfq.id}`} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              View Details <ExternalLink size={16} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
