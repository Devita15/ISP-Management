const express = require('express');
const router = express.Router();
const brokerLedgerController = require('../controllers/brokerLedgerController');
const { protect } = require('../middlewares/auth');

// ============================================================
// SPECIFIC ROUTES FIRST (before any param routes)
// ============================================================

// Get all pending on-account payments (non-cash) across all branches and brokers
router.get(
  '/pending-on-account-payments',
  protect,
  brokerLedgerController.getPendingOnAccountPayments
);

// Get all pending CREDIT transactions for approval
router.get(
  '/pending-credits',
  protect,
  brokerLedgerController.getPendingCreditTransactions
);

// Get summary of all brokers with their ledger information (detailed)
router.get(
  '/summary/detailed',
  protect,
  brokerLedgerController.getDetailedBrokersSummary
);

// Get broker-wise summary for a specific branch
router.get(
  '/summary/branch/:branchId',
  protect,
  brokerLedgerController.getBrokerWiseSummary
);

// ============================================================
// EXCHANGE BOOKINGS ROUTE  ← ADD THIS
// ============================================================

// Get exchange bookings for a broker with payment tracking
// Usage: GET /api/v1/broker-ledger/exchange-bookings?brokerId=xxx&branchId=xxx
router.get(
  '/exchange-bookings',
  protect,
  brokerLedgerController.getExchangeBookings
);

// ============================================================
// BROKER LEDGER STATEMENT
// ============================================================

// Get ledger statement for a broker across all branches
router.get(
  '/statement/:brokerId',
  protect,
  brokerLedgerController.getStatement
);

// ============================================================
// BROKER + BRANCH ROUTES
// ============================================================

// Add transaction to broker ledger in a specific branch
router.post(
  '/transaction/:brokerId/:branchId',
  protect,
  brokerLedgerController.addTransaction
);

// Approve a pending broker ledger transaction
router.patch(
  '/approve-transaction/:brokerId/:branchId/:transactionId',
  protect,
  brokerLedgerController.approveBrokerTransaction
);

// Approve an on-account payment
router.patch(
  '/approve-on-account/:brokerId/:branchId/:transactionId',
  protect,
  brokerLedgerController.approveOnAccountPayment
);

// Get pending approval transactions for a broker in a branch
router.get(
  '/pending-transactions/:brokerId/:branchId',
  protect,
  brokerLedgerController.getPendingTransactions
);

// Add on-account payment for a broker in a specific branch
router.post(
  '/on-account/:brokerId/:branchId',
  protect,
  brokerLedgerController.addOnAccountPayment
);

// Deposit on-account payment
router.post(
  '/deposit/:brokerId/:branchId',
  protect,
  brokerLedgerController.depositOnAccount
);

// Get on-account summary
router.get(
  '/on-account/:brokerId/:branchId',
  protect,
  brokerLedgerController.getOnAccountSummary
);

// Get pending debits and on-account balance
router.get(
  '/pending-debits/:brokerId/:branchId',
  protect,
  brokerLedgerController.getPendingDebits
);

// Manually trigger auto-allocation of on-account funds to pending debits
router.post(
  '/auto-allocate/:brokerId/:branchId',
  protect,
  brokerLedgerController.autoAllocateFunds
);

// Get ALL transactions for a broker in a specific branch (with all receipts)
router.get(
  '/branch-transactions/:brokerId/:branchId',
  protect,
  brokerLedgerController.getAllBranchTransactions
);

// Get transaction by ID
router.get(
  '/transaction/:transactionId',
  protect,
  brokerLedgerController.getTransactionById
);

// ============================================================
// CATCH-ALL PARAM ROUTE — MUST BE LAST
// ============================================================

// Get ledger for a broker in a specific branch
router.get(
  '/:brokerId/:branchId',
  protect,
  brokerLedgerController.getLedger
);

module.exports = router;
