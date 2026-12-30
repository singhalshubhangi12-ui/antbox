const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const AIAnalysis = require('../models/AIAnalysis');
const AuditLog = require('../models/AuditLog');
const { DEMO_TICKETS, DEMO_ANALYSES, DEMO_AUDIT_LOGS } = require('../data/seedData');

const LOCAL_DB_PATH = path.join(__dirname, '..', 'data', 'localDb.json');

class HybridDataStore {
  constructor() {
    this.useMongo = false;
    this.localData = {
      tickets: [],
      analyses: [],
      auditLogs: [],
    };
  }

  async init(mongoUri) {
    if (mongoUri && mongoUri.trim()) {
      try {
        await mongoose.connect(mongoUri.trim(), { serverSelectionTimeoutMS: 4000 });
        this.useMongo = true;
        console.log('Connected to MongoDB via Mongoose.');

        const demoCount = await Ticket.countDocuments({ sourceType: 'demo' });
        if (demoCount === 0) {
          for (const t of DEMO_TICKETS) {
            await Ticket.updateOne({ ticketId: t.ticketId }, { $setOnInsert: t }, { upsert: true });
          }
          for (const a of DEMO_ANALYSES) {
            await AIAnalysis.updateOne(
              { ticketId: a.ticketId },
              { $setOnInsert: a },
              { upsert: true }
            );
          }
          for (const l of DEMO_AUDIT_LOGS) {
            await AuditLog.updateOne(
              { ticketId: l.ticketId, humanAction: l.humanAction },
              { $setOnInsert: l },
              { upsert: true }
            );
          }
          console.log('Seeded initial DEMO_TICKETS, DEMO_ANALYSES, and DEMO_AUDIT_LOGS into MongoDB.');
        }
        return;
      } catch (err) {
        console.warn('MongoDB connection failed, falling back to file-backed persistent store:', err.message);
      }
    } else {
      console.log('No MONGODB_URI configured — using file-backed persistent store (server/data/localDb.json).');
    }

    this.useMongo = false;
    this._loadLocalFile();
  }

  _loadLocalFile() {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      try {
        const raw = fs.readFileSync(LOCAL_DB_PATH, 'utf-8');
        this.localData = JSON.parse(raw);
        if (!Array.isArray(this.localData.tickets)) this.localData.tickets = [];
        if (!Array.isArray(this.localData.analyses)) this.localData.analyses = [];
        if (!Array.isArray(this.localData.auditLogs)) this.localData.auditLogs = [];
        return;
      } catch {
        // fall through to seed
      }
    }
    this.localData = {
      tickets: JSON.parse(JSON.stringify(DEMO_TICKETS)),
      analyses: JSON.parse(JSON.stringify(DEMO_ANALYSES)),
      auditLogs: JSON.parse(JSON.stringify(DEMO_AUDIT_LOGS)),
    };
    this._saveLocalFile();
  }

  _saveLocalFile() {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(this.localData, null, 2), 'utf-8');
  }

  getStorageMode() {
    return this.useMongo ? 'mongodb' : 'local-file-persistent';
  }

  async getTickets(filter = {}) {
    if (this.useMongo) {
      const query = {};
      if (filter.sourceType && filter.sourceType !== 'all') query.sourceType = filter.sourceType;
      if (filter.status && filter.status !== 'All') query.status = filter.status;
      return await Ticket.find(query).sort({ createdAt: -1 }).lean();
    }
    let list = [...this.localData.tickets];
    if (filter.sourceType && filter.sourceType !== 'all') {
      list = list.filter((t) => t.sourceType === filter.sourceType);
    }
    if (filter.status && filter.status !== 'All') {
      list = list.filter((t) => t.status === filter.status);
    }
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async getTicketById(ticketId) {
    if (this.useMongo) {
      return await Ticket.findOne({ ticketId }).lean();
    }
    return this.localData.tickets.find((t) => t.ticketId === ticketId) || null;
  }

  async createTicket(ticketDoc) {
    if (this.useMongo) {
      const created = await Ticket.create(ticketDoc);
      return created.toObject();
    }
    this.localData.tickets.unshift(ticketDoc);
    this._saveLocalFile();
    return ticketDoc;
  }

  async updateTicket(ticketId, updates) {
    if (this.useMongo) {
      return await Ticket.findOneAndUpdate(
        { ticketId },
        { $set: { ...updates, updatedAt: new Date() } },
        { new: true }
      ).lean();
    }
    const idx = this.localData.tickets.findIndex((t) => t.ticketId === ticketId);
    if (idx === -1) return null;
    this.localData.tickets[idx] = {
      ...this.localData.tickets[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this._saveLocalFile();
    return this.localData.tickets[idx];
  }

  async deleteTicket(ticketId) {
    if (this.useMongo) {
      const deleted = await Ticket.findOneAndDelete({ ticketId }).lean();
      if (deleted) {
        await AIAnalysis.deleteMany({ ticketId });
      }
      return deleted;
    }
    const idx = this.localData.tickets.findIndex((t) => t.ticketId === ticketId);
    if (idx === -1) return null;
    const [removed] = this.localData.tickets.splice(idx, 1);
    this.localData.analyses = this.localData.analyses.filter((a) => a.ticketId !== ticketId);
    this._saveLocalFile();
    return removed;
  }

  async getLatestAnalysis(ticketId) {
    if (this.useMongo) {
      return await AIAnalysis.findOne({ ticketId }).sort({ createdAt: -1 }).lean();
    }
    const matches = this.localData.analyses
      .filter((a) => a.ticketId === ticketId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return matches[0] || null;
  }

  async getAllAnalyses(ticketIds = null) {
    if (this.useMongo) {
      const query = ticketIds ? { ticketId: { $in: ticketIds } } : {};
      return await AIAnalysis.find(query).sort({ createdAt: -1 }).lean();
    }
    let list = [...this.localData.analyses];
    if (ticketIds) {
      const set = new Set(ticketIds);
      list = list.filter((a) => set.has(a.ticketId));
    }
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async saveAnalysis(analysisDoc) {
    if (this.useMongo) {
      const created = await AIAnalysis.create(analysisDoc);
      return created.toObject();
    }
    this.localData.analyses.unshift(analysisDoc);
    this._saveLocalFile();
    return analysisDoc;
  }

  async getAuditLogs(filter = {}) {
    if (this.useMongo) {
      const query = {};
      if (filter.sourceType && filter.sourceType !== 'all') query.sourceType = filter.sourceType;
      if (filter.humanAction && filter.humanAction !== 'All') query.humanAction = filter.humanAction;
      if (filter.ticketId) query.ticketId = filter.ticketId;
      return await AuditLog.find(query).sort({ createdAt: -1 }).lean();
    }
    let list = [...this.localData.auditLogs];
    if (filter.sourceType && filter.sourceType !== 'all') {
      list = list.filter((l) => l.sourceType === filter.sourceType);
    }
    if (filter.humanAction && filter.humanAction !== 'All') {
      list = list.filter((l) => l.humanAction === filter.humanAction);
    }
    if (filter.ticketId) {
      list = list.filter((l) => l.ticketId === filter.ticketId);
    }
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async createAuditLog(logDoc) {
    if (this.useMongo) {
      const created = await AuditLog.create(logDoc);
      return created.toObject();
    }
    this.localData.auditLogs.unshift(logDoc);
    this._saveLocalFile();
    return logDoc;
  }

  // Resets ONLY demo data — never deletes real user-entered records
  async resetDemoOnly() {
    if (this.useMongo) {
      await Ticket.deleteMany({ sourceType: 'demo' });
      const demoIds = DEMO_TICKETS.map((t) => t.ticketId);
      await AIAnalysis.deleteMany({ ticketId: { $in: demoIds } });
      await AuditLog.deleteMany({ sourceType: 'demo' });

      await Ticket.insertMany(DEMO_TICKETS);
      await AIAnalysis.insertMany(DEMO_ANALYSES);
      await AuditLog.insertMany(DEMO_AUDIT_LOGS);
      return;
    }

    this.localData.tickets = [
      ...this.localData.tickets.filter((t) => t.sourceType === 'real'),
      ...JSON.parse(JSON.stringify(DEMO_TICKETS)),
    ];
    const realTicketIds = new Set(
      this.localData.tickets.filter((t) => t.sourceType === 'real').map((t) => t.ticketId)
    );
    this.localData.analyses = [
      ...this.localData.analyses.filter((a) => realTicketIds.has(a.ticketId)),
      ...JSON.parse(JSON.stringify(DEMO_ANALYSES)),
    ];
    this.localData.auditLogs = [
      ...this.localData.auditLogs.filter((l) => l.sourceType === 'real'),
      ...JSON.parse(JSON.stringify(DEMO_AUDIT_LOGS)),
    ];
    this._saveLocalFile();
  }
}

module.exports = new HybridDataStore();
