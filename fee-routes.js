// fee-routes.js
// RHS Fee Receipt System — MongoDB Routes
// Uses Mongoose (same as server.js — no separate connection needed)

const express = require('express');
const mongoose = require('mongoose');
const router  = express.Router();

// ── Fee Receipts Schema ──────────────────────────────────────────
const feeDataSchema = new mongoose.Schema({
  schoolId:  { type: String, required: true, unique: true },
  receipts:  { type: Array,  default: [] },
  counter:   { type: Number, default: 0  },
  settings:  { type: Object, default: null },
  syncedAt:  { type: String, default: null }
});
const FeeData = mongoose.models.FeeData || mongoose.model('FeeData', feeDataSchema);

// ── GET /api/fee/:schoolId ───────────────────────────────────────
router.get('/:schoolId', async (req, res) => {
  try {
    const doc = await FeeData.findOne({ schoolId: req.params.schoolId }).lean();
    if (!doc) return res.json({ receipts: [], counter: 0, settings: null, syncedAt: null });
    res.json({
      receipts: doc.receipts || [],
      counter:  doc.counter  || 0,
      settings: doc.settings || null,
      syncedAt: doc.syncedAt || null
    });
  } catch (err) {
    console.error('FEE GET error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/fee/:schoolId ──────────────────────────────────────
router.post('/:schoolId', async (req, res) => {
  try {
    const { receipts, counter, settings } = req.body;
    if (!Array.isArray(receipts))
      return res.status(400).json({ error: 'receipts must be array' });

    const existing = await FeeData.findOne({ schoolId: req.params.schoolId }).lean();
    const existingReceipts = existing?.receipts || [];

    const map = {};
    existingReceipts.forEach(r => { map[r.receiptNo] = r; });
    receipts.forEach(r => { map[r.receiptNo] = r; });
    const merged = Object.values(map)
      .sort((a, b) => b.receiptNo.localeCompare(a.receiptNo));

    const newCounter = Math.max(counter || 0, existing?.counter || 0);
    const syncedAt   = new Date().toISOString();

    await FeeData.findOneAndUpdate(
      { schoolId: req.params.schoolId },
      { $set: { receipts: merged, counter: newCounter, settings: settings || existing?.settings || null, syncedAt } },
      { upsert: true, new: true }
    );

    res.json({ ok: true, total: merged.length, counter: newCounter, syncedAt });
  } catch (err) {
    console.error('FEE POST error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/fee/:schoolId/receipt/:receiptNo ─────────────────
router.delete('/:schoolId/receipt/:receiptNo', async (req, res) => {
  try {
    const doc = await FeeData.findOne({ schoolId: req.params.schoolId });
    if (!doc) return res.status(404).json({ error: 'School not found' });

    const before = doc.receipts.length;
    doc.receipts = doc.receipts.filter(r => r.receiptNo !== req.params.receiptNo);
    doc.syncedAt = new Date().toISOString();
    await doc.save();

    res.json({ ok: true, removed: before - doc.receipts.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
