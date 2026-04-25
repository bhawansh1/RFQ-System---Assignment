import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Send } from 'lucide-react';

export default function CreateRFQ() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    initialCloseDate: '',
    forcedCloseDate: '',
    pickupDate: '',
    triggerWindowMinutes: 10,
    extensionDurationMinutes: 5,
    extensionTriggerType: 'BID_RECEIVED',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/rfqs', formData);
      navigate('/');
    } catch (err: any) {
      console.error('Error creating RFQ:', err);
      const msg = err.response?.data?.error || 'Failed to create RFQ. Please check all dates are valid.';
      alert(msg);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="title">Create New RFQ</h1>
      <form className="card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>RFQ Name / Reference ID</label>
          <input 
            required 
            type="text" 
            placeholder="e.g. SHIP-2024-001" 
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Bid Start Date & Time</label>
            <input 
              required 
              type="datetime-local" 
              value={formData.startDate}
              onChange={e => setFormData({...formData, startDate: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label>Pickup / Service Date</label>
            <input 
              required 
              type="date" 
              value={formData.pickupDate}
              onChange={e => setFormData({...formData, pickupDate: e.target.value})}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Initial Bid Close Date & Time</label>
            <input 
              required 
              type="datetime-local" 
              value={formData.initialCloseDate}
              onChange={e => setFormData({...formData, initialCloseDate: e.target.value})}
            />
          </div>
          <div className="form-group">
            <label>Forced Bid Close Date & Time</label>
            <input 
              required 
              type="datetime-local" 
              value={formData.forcedCloseDate}
              onChange={e => setFormData({...formData, forcedCloseDate: e.target.value})}
            />
          </div>
        </div>

        <hr style={{ border: 'none', borderBottom: '1px solid var(--border-color)', margin: '1.5rem 0' }} />
        
        <h3 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>British Auction Configuration</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Trigger Window (X Minutes)</label>
            <input 
              type="number" 
              value={formData.triggerWindowMinutes}
              onChange={e => setFormData({...formData, triggerWindowMinutes: Number(e.target.value)})}
            />
          </div>
          <div className="form-group">
            <label>Extension Duration (Y Minutes)</label>
            <input 
              type="number" 
              value={formData.extensionDurationMinutes}
              onChange={e => setFormData({...formData, extensionDurationMinutes: Number(e.target.value)})}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Extension Trigger Rule</label>
          <select 
            value={formData.extensionTriggerType}
            onChange={e => setFormData({...formData, extensionTriggerType: e.target.value})}
          >
            <option value="BID_RECEIVED">Any Bid Received in last X mins</option>
            <option value="RANK_CHANGE">Any Supplier Rank Change in last X mins</option>
            <option value="L1_RANK_CHANGE">Lowest Bidder (L1) Change in last X mins</option>
          </select>
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
          Initialize Auction <Send size={18} />
        </button>
      </form>
    </div>
  );
}
