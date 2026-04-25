import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { Info, History, DollarSign, Timer, RefreshCw } from 'lucide-react';

export default function RFQDetails() {
  const { id } = useParams();
  const [rfq, setRfq] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [bidData, setBidData] = useState({
    carrierName: '',
    freightCharges: '',
    originCharges: '',
    destinationCharges: '',
    transitTime: '',
    validity: ''
  });

  const fetchDetails = async () => {
    try {
      const res = await axios.get(`/api/rfqs/${id}`);
      setRfq(res.data);
    } catch (err) {
      console.error('Error fetching details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
    const interval = setInterval(fetchDetails, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, [id]);

  const handleBidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`/api/rfqs/${id}/bids`, bidData);
      setBidData({
        carrierName: '',
        freightCharges: '',
        originCharges: '',
        destinationCharges: '',
        transitTime: '',
        validity: ''
      });
      fetchDetails();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to submit bid');
    }
  };

  if (loading || !rfq) return <div>Loading...</div>;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 className="title" style={{ marginBottom: 0 }}>{rfq.name}</h1>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span className={`status-badge status-${rfq.status.toLowerCase().replace('_', '-')}`}>
              {rfq.status}
            </span>
            <button onClick={fetchDetails} className="btn" style={{ padding: '0.5rem' }}><RefreshCw size={18} /></button>
          </div>
        </div>

        {/* Bids Table */}
        <section className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <DollarSign size={20} color="var(--primary)" /> Supplier Rankings
          </h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Carrier</th>
                  <th>Freight</th>
                  <th>Origin</th>
                  <th>Dest.</th>
                  <th>Total</th>
                  <th>Transit</th>
                </tr>
              </thead>
              <tbody>
                {rfq.bids.map((bid: any, index: number) => (
                  <tr key={bid.id}>
                    <td className={index === 0 ? 'rank-l1' : ''}>L{index + 1}</td>
                    <td>{bid.carrierName}</td>
                    <td>${bid.freightCharges}</td>
                    <td>${bid.originCharges}</td>
                    <td>${bid.destinationCharges}</td>
                    <td style={{ fontWeight: 600 }}>${bid.totalAmount}</td>
                    <td>{bid.transitTime}</td>
                  </tr>
                ))}
                {rfq.bids.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                      No bids submitted yet. Be the first to bid!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Activity Log */}
        <section className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={20} color="var(--primary)" /> Auction Activity Log
          </h3>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {rfq.activityLogs.map((log: any) => (
              <div key={log.id} className="log-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 600, color: log.action === 'AUCTION_EXTENDED' ? 'var(--warning)' : 'var(--text-main)' }}>
                    {log.action}
                  </span>
                  <span className="log-time">{format(new Date(log.createdAt), 'HH:mm:ss')}</span>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{log.details}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Sidebar */}
      <aside className="sidebar">
        <section className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Info size={18} color="var(--primary)" /> Configuration
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Trigger Window (X)</span>
              <span>{rfq.triggerWindowMinutes} mins</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Extension (Y)</span>
              <span>{rfq.extensionDurationMinutes} mins</span>
            </div>
            <div style={{ borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }}></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Current Close Time</span>
              <span style={{ color: 'var(--primary)', fontWeight: 600 }}>
                {format(new Date(rfq.currentCloseDate), 'HH:mm:ss (MMM d)')}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Forced Close Time</span>
              <span style={{ color: 'var(--danger)', fontWeight: 600 }}>
                {format(new Date(rfq.forcedCloseDate), 'HH:mm:ss (MMM d)')}
              </span>
            </div>
          </div>
        </section>

        {rfq.status === 'ACTIVE' && (
          <section className="card">
            <h3 style={{ marginBottom: '1rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Timer size={18} color="var(--success)" /> Submit Your Quote
            </h3>
            <form onSubmit={handleBidSubmit}>
              <div className="form-group">
                <input 
                  required 
                  placeholder="Carrier Name" 
                  value={bidData.carrierName}
                  onChange={e => setBidData({...bidData, carrierName: e.target.value})}
                />
              </div>
              <div className="form-group">
                <input 
                  required 
                  type="number" 
                  placeholder="Freight Charges" 
                  value={bidData.freightCharges}
                  onChange={e => setBidData({...bidData, freightCharges: e.target.value})}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div className="form-group">
                  <input 
                    required 
                    type="number" 
                    placeholder="Origin" 
                    value={bidData.originCharges}
                    onChange={e => setBidData({...bidData, originCharges: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <input 
                    required 
                    type="number" 
                    placeholder="Destination" 
                    value={bidData.destinationCharges}
                    onChange={e => setBidData({...bidData, destinationCharges: e.target.value})}
                  />
                </div>
              </div>
              <div className="form-group">
                <input 
                  required 
                  placeholder="Transit Time (e.g. 5 days)" 
                  value={bidData.transitTime}
                  onChange={e => setBidData({...bidData, transitTime: e.target.value})}
                />
              </div>
              <div className="form-group">
                <input 
                  required 
                  placeholder="Validity (e.g. 30 days)" 
                  value={bidData.validity}
                  onChange={e => setBidData({...bidData, validity: e.target.value})}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Bid</button>
            </form>
          </section>
        )}
      </aside>
    </div>
  );
}
