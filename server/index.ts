import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Endpoints

// 1. Create RFQ
app.post('/api/rfqs', async (req, res) => {
  console.log('Incoming RFQ creation:', req.body);
  try {
    const {
      name,
      startDate,
      initialCloseDate,
      forcedCloseDate,
      pickupDate,
      triggerWindowMinutes,
      extensionDurationMinutes,
      extensionTriggerType,
    } = req.body;

    if (new Date(forcedCloseDate) <= new Date(initialCloseDate)) {
      return res.status(400).json({ error: 'Forced Bid Close Time must be later than Bid Close Time' });
    }

    const rfq = await prisma.rFQ.create({
      data: {
        name,
        startDate: new Date(startDate),
        initialCloseDate: new Date(initialCloseDate),
        currentCloseDate: new Date(initialCloseDate),
        forcedCloseDate: new Date(forcedCloseDate),
        pickupDate: new Date(pickupDate),
        triggerWindowMinutes: Number(triggerWindowMinutes),
        extensionDurationMinutes: Number(extensionDurationMinutes),
        extensionTriggerType,
      },
    });

    res.status(201).json(rfq);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 2. Get all RFQs
app.get('/api/rfqs', async (req, res) => {
  try {
    const rfqs = await prisma.rFQ.findMany({
      include: {
        bids: {
          orderBy: { totalAmount: 'asc' },
          take: 1
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    // Process status updates dynamically if time passed
    const now = new Date();
    const processedRfqs = rfqs.map((rfq) => {
      let status = rfq.status;
      if (status === 'ACTIVE' && now > rfq.currentCloseDate) {
        status = now > rfq.forcedCloseDate ? 'FORCE_CLOSED' : 'CLOSED';
      }
      return { ...rfq, status };
    });

    res.json(processedRfqs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Get RFQ Details
app.get('/api/rfqs/:id', async (req, res) => {
  try {
    const rfq = await prisma.rFQ.findUnique({
      where: { id: req.params.id },
      include: {
        bids: {
          orderBy: { totalAmount: 'asc' }
        },
        activityLogs: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!rfq) return res.status(404).json({ error: 'RFQ not found' });

    let status = rfq.status;
    const now = new Date();
    if (status === 'ACTIVE' && now > rfq.currentCloseDate) {
      status = now > rfq.forcedCloseDate ? 'FORCE_CLOSED' : 'CLOSED';
    }

    res.json({ ...rfq, status });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Submit Bid (British Auction Engine)
app.post('/api/rfqs/:id/bids', async (req, res) => {
  try {
    const { id } = req.params;
    const { carrierName, freightCharges, originCharges, destinationCharges, transitTime, validity } = req.body;
    
    const totalAmount = Number(freightCharges) + Number(originCharges) + Number(destinationCharges);

    const rfq = await prisma.rFQ.findUnique({
      where: { id },
      include: { bids: { orderBy: { totalAmount: 'asc' } } }
    });

    if (!rfq) return res.status(404).json({ error: 'RFQ not found' });

    const now = new Date();
    
    if (now > rfq.currentCloseDate || rfq.status !== 'ACTIVE') {
      return res.status(400).json({ error: 'Auction is closed for bidding' });
    }

    const previousL1 = rfq.bids.length > 0 ? rfq.bids[0] : null;

    // Create Bid inside transaction
    const [newBid] = await prisma.$transaction([
      prisma.bid.create({
        data: {
          rfqId: id,
          carrierName,
          freightCharges: Number(freightCharges),
          originCharges: Number(originCharges),
          destinationCharges: Number(destinationCharges),
          totalAmount,
          transitTime,
          validity,
        }
      }),
      prisma.activityLog.create({
        data: {
          rfqId: id,
          action: 'BID_RECEIVED',
          details: `Bid of $${totalAmount} submitted by ${carrierName}`,
        }
      })
    ]);

    // Check Trigger Window
    const timeRemainingMs = rfq.currentCloseDate.getTime() - now.getTime();
    const triggerWindowMs = rfq.triggerWindowMinutes * 60 * 1000;

    let shouldExtend = false;
    let extensionReason = '';

    if (timeRemainingMs <= triggerWindowMs && timeRemainingMs > 0) {
      if (rfq.extensionTriggerType === 'BID_RECEIVED') {
        shouldExtend = true;
        extensionReason = 'Bid received within trigger window';
      } else if (rfq.extensionTriggerType === 'RANK_CHANGE') {
        // Any rank change: This bid ranks better than the worst or changes the order
        // For simplicity, any new bid that isn't the absolute lowest but beats someone causes a rank change.
        // Actually, ANY new bid changes the total rankings unless it's the absolute worst.
        const isWorst = rfq.bids.length > 0 && totalAmount >= rfq.bids[rfq.bids.length - 1].totalAmount;
        if (!isWorst || rfq.bids.length === 0) {
           shouldExtend = true;
           extensionReason = 'Supplier ranking changed';
        }
      } else if (rfq.extensionTriggerType === 'L1_RANK_CHANGE') {
        if (!previousL1 || totalAmount < previousL1.totalAmount) {
          shouldExtend = true;
          extensionReason = 'L1 Supplier changed';
        }
      }
    }

    if (shouldExtend) {
      const newCloseDate = new Date(rfq.currentCloseDate.getTime() + (rfq.extensionDurationMinutes * 60 * 1000));
      
      const finalCloseDate = newCloseDate > rfq.forcedCloseDate ? rfq.forcedCloseDate : newCloseDate;

      if (rfq.currentCloseDate.getTime() !== finalCloseDate.getTime()) {
        await prisma.$transaction([
          prisma.rFQ.update({
            where: { id },
            data: { currentCloseDate: finalCloseDate }
          }),
          prisma.activityLog.create({
            data: {
              rfqId: id,
              action: 'AUCTION_EXTENDED',
              details: `Auction extended to ${finalCloseDate.toISOString()} due to: ${extensionReason}`,
            }
          })
        ]);
      }
    }

    res.status(201).json(newBid);

  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
