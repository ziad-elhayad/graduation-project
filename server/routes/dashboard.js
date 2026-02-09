const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');

// Models
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const InventoryTransaction = require('../models/InventoryTransaction');
const Complaint = require('../models/Complaint');

// @route   GET /api/dashboard/kpis
// @desc    Get dashboard KPIs
// @access  Private
router.get('/kpis', protect, async (req, res) => {
    try {
        const { department } = req.query;
        let data = {};

        if (!department || req.user.role === 'admin') {
            // General/Admin KPIs
            const [
                totalProducts,
                lowStockProducts,
                outOfStockProducts,
                totalCustomers,
                totalComplaints
            ] = await Promise.all([
                Product.countDocuments({ isActive: true }),
                Product.countDocuments({
                    $expr: { $lte: ['$currentStock', '$minStockLevel'] },
                    currentStock: { $gt: 0 },
                    isActive: true
                }),
                Product.countDocuments({ currentStock: 0, isActive: true }),
                Customer.countDocuments({ isActive: true }),
                Complaint.countDocuments()
            ]);

            data = {
                inventory: {
                    totalProducts,
                    lowStockAlerts: lowStockProducts,
                    outOfStockAlerts: outOfStockProducts
                },
                customers: { total: totalCustomers },
                complaints: { total: totalComplaints }
            };
        }

        // Department specific data
        if (department === 'CRM' || req.user.role === 'admin') {
            if (!data.customers) data.customers = await Customer.countDocuments({ isActive: true });
            if (!data.complaints) data.complaints = await Complaint.countDocuments();
        }



        if (department === 'Inventory' || req.user.role === 'admin') {
            if (!data.inventory) {
                const products = await Product.find({ isActive: true });
                data.totalValue = products.reduce((sum, p) => sum + (p.currentStock * p.unitCost), 0);
                data.products = products.length;
                data.lowStock = products.filter(p => p.currentStock <= p.minStockLevel && p.currentStock > 0).length;
                data.outOfStock = products.filter(p => p.currentStock === 0).length;
            } else {
                const products = await Product.find({ isActive: true });
                data.inventory.totalValue = products.reduce((sum, p) => sum + (p.currentStock * p.unitCost), 0);
                data.inventory.outOfStock = products.filter(p => p.currentStock === 0).length;
            }
            data.movements = await InventoryTransaction.countDocuments({
                createdAt: { $gte: new Date(new Date().setDate(new Date().getDate() - 7)) }
            });
        }

        res.json({
            success: true,
            data
        });
    } catch (error) {
        console.error('Get KPIs error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/dashboard/recent-activities
// @desc    Get recent activities
// @access  Private
router.get('/recent-activities', protect, async (req, res) => {
    try {
        const { department } = req.query;
        let activities = [];

        // Activities logic removed as they depended on SalesOrders
        // In a real app, we might add "New Customer" or "New Complaint" here.
        activities = [];

        // Sort combined activities
        activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        res.json({
            success: true,
            data: activities.slice(0, 10)
        });
    } catch (error) {
        console.error('Get activities error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Sales chart removed as SalesOrders are gone
router.get('/sales-chart', protect, async (req, res) => {
    res.json({
        success: true,
        data: []
    });
});

// @route   GET /api/dashboard/department-chart
// @desc    Get department specific chart data
// @access  Private
router.get('/department-chart', protect, async (req, res) => {
    try {
        const { department } = req.query;
        const last30Days = new Date();
        last30Days.setDate(last30Days.getDate() - 30);
        let data = [];

        if (department === 'CRM') {
            // Placeholder for CRM chart (e.g. complaints over time)
            data = [];

        } else if (department === 'Inventory') {
            // Inventory value over time snapshot is hard without history table, 
            // for now return current stock value as a single point or dummy trend
            // Better to show transaction volume
            const transactions = await InventoryTransaction.aggregate([
                { $match: { createdAt: { $gte: last30Days } } },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                        value: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ]);
            data = transactions;
        }

        res.json({
            success: true,
            data
        });
    } catch (error) {
        console.error('Get department chart error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
