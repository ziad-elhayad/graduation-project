const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../config.env') });


// Import models
const User = require('../models/User');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Complaint = require('../models/Complaint');

const seedData = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/erp-system';
    console.log('Connecting to MongoDB at:', dbUri);
    await mongoose.connect(dbUri);
    console.log('Connected to MongoDB');

    // Clear all existing collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    for (const collection of collections) {
      console.log(`Clearing collection: ${collection.name}`);
      await mongoose.connection.db.collection(collection.name).deleteMany({});
    }
    console.log('Cleared all data from the database');

    // Create users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@erp.com',
        password: 'password123',
        role: 'admin',
        department: 'Inventory'
      },
      {
        name: 'CRM Manager',
        email: 'crm.manager@erp.com',
        password: 'password123',
        role: 'manager',
        department: 'CRM'
      },
      {
        name: 'Inventory Manager',
        email: 'inventory.manager@erp.com',
        password: 'password123',
        role: 'manager',
        department: 'Inventory'
      },
      {
        name: 'CRM Employee',
        email: 'crm.employee@erp.com',
        password: 'password123',
        role: 'employee',
        department: 'CRM'
      },
      {
        name: 'Inventory Employee',
        email: 'inventory.employee@erp.com',
        password: 'password123',
        role: 'employee',
        department: 'Inventory'
      }
    ]);

    console.log('Created users');

    // Create products
    const products = await Product.create([
      {
        name: 'Steel Rods',
        sku: 'SR-001',
        description: 'High-grade steel rods for manufacturing',
        category: 'raw-material',
        unit: 'pieces',
        currentStock: 1000,
        minStockLevel: 200,
        maxStockLevel: 2000,
        unitCost: 25.50
      },
      {
        name: 'Aluminum Sheets',
        sku: 'AS-002',
        description: 'Premium aluminum sheets',
        category: 'raw-material',
        unit: 'sheets',
        currentStock: 500,
        minStockLevel: 100,
        maxStockLevel: 1000,
        unitCost: 45.00
      },
      {
        name: 'Electronic Components',
        sku: 'EC-003',
        description: 'Various electronic components',
        category: 'component',
        unit: 'units',
        currentStock: 2000,
        minStockLevel: 500,
        maxStockLevel: 5000,
        unitCost: 12.75
      },
      {
        name: 'Finished Widget A',
        sku: 'WA-001',
        description: 'High-quality widget type A',
        category: 'finished-good',
        unit: 'units',
        currentStock: 150,
        minStockLevel: 50,
        maxStockLevel: 500,
        unitCost: 85.00,
        sellingPrice: 120.00
      },
      {
        name: 'Finished Widget B',
        sku: 'WB-002',
        description: 'Premium widget type B',
        category: 'finished-good',
        unit: 'units',
        currentStock: 75,
        minStockLevel: 25,
        maxStockLevel: 300,
        unitCost: 95.00,
        sellingPrice: 140.00
      },
      {
        name: 'Out of Stock Widget',
        sku: 'OS-003',
        description: 'Currently out of stock item',
        category: 'finished-good',
        unit: 'units',
        currentStock: 0,
        minStockLevel: 10,
        maxStockLevel: 100,
        unitCost: 15.00,
        sellingPrice: 30.00
      }
    ]);

    console.log('Created products');

    // Create customers
    const customers = await Customer.create([
      {
        name: 'TechCorp Solutions',
        email: 'orders@techcorp.com',
        phone: '+1-555-0201',
        company: 'TechCorp Solutions',
        customerType: 'business',
        creditLimit: 50000,
        address: {
          street: '789 Business Park Dr',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94105',
          country: 'USA'
        }
      },
      {
        name: 'Manufacturing Plus',
        email: 'contact@mfgplus.com',
        phone: '+1-555-0202',
        company: 'Manufacturing Plus Inc.',
        customerType: 'business',
        creditLimit: 75000,
        address: {
          street: '321 Industrial Way',
          city: 'Houston',
          state: 'TX',
          zipCode: '77001',
          country: 'USA'
        }
      },
      {
        name: 'John Doe',
        email: 'john.doe@email.com',
        phone: '+1-555-0203',
        customerType: 'individual',
        creditLimit: 5000
      }
    ]);

    console.log('Created customers');

    // Create complaints
    const complaints = await Complaint.create([
      {
        complaintNumber: 'CMP0001',
        customer: customers[0]._id,
        subject: 'Product Quality Issue',
        description: 'Widget A received has surface scratches.',
        category: 'product-quality',
        priority: 'high',
        status: 'open'
      },
      {
        complaintNumber: 'CMP0002',
        customer: customers[1]._id,
        subject: 'Late Delivery',
        description: 'Order was supposed to arrive yesterday.',
        category: 'delivery',
        priority: 'medium',
        status: 'in-progress'
      }
    ]);

    console.log('Created complaints');


    console.log('✅ Seed data created successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Users: ${users.length}`);
    console.log(`- Products: ${products.length}`);
    console.log(`- Customers: ${customers.length}`);
    console.log(`- Complaints: ${complaints.length}`);
    console.log('\n🔑 Login credentials:');
    console.log('Admin: admin@erp.com / password123');
    console.log('CRM Manager: crm.manager@erp.com / password123');
    console.log('Inventory Manager: inventory.manager@erp.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    if (error.errors) {
      Object.keys(error.errors).forEach(key => {
        console.error(`Validation error on ${key}: ${error.errors[key].message}`);
        console.error(`Value: ${error.errors[key].value}`);
      });
    }
    process.exit(1);
  }
};

seedData();
