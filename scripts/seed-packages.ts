/**
 * Seed Packages Script
 *
 * Seeds the Firestore packages collection from CSV files.
 *
 * Usage:
 *   npm run seed:packages
 *
 * CSV files should be placed in: public/data/*.csv
 *
 * Expected CSV columns:
 *   - id (required): Unique package ID
 *   - name (required): Package name
 *   - category (required): Category name
 *   - description (required): Package description
 *   - cost (required): Cost display string
 *   - tier (optional): Badge tier (e.g., "POPULAR", "BESTSELLER")
 *   - order (optional): Sort order within category (defaults to 0)
 *   - status (optional): "active", "draft", or "archived" (defaults to "active")
 *
 * Requirements:
 *   - FIREBASE_SERVICE_ACCOUNT_KEY in .env.local
 *   - NEXT_PUBLIC_FIREBASE_PROJECT_ID in .env.local
 */

import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { parse } from 'csv-parse/sync';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// Initialize Firebase Admin
function initializeFirebase() {
  if (getApps().length > 0) {
    console.log('✓ Firebase Admin already initialized');
    return;
  }

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (!projectId) {
    throw new Error('NEXT_PUBLIC_FIREBASE_PROJECT_ID is required in .env.local');
  }

  if (!serviceAccountKey) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY is required in .env.local');
  }

  const serviceAccount = JSON.parse(serviceAccountKey);

  initializeApp({
    credential: cert(serviceAccount),
    projectId,
  });

  console.log('✓ Firebase Admin initialized');
}

// Read and parse CSV files
function readCSVFiles(): Array<{ id: string; [key: string]: any }> {
  const dataDir = path.resolve(process.cwd(), 'public', 'data');

  if (!fs.existsSync(dataDir)) {
    throw new Error(`Data directory not found: ${dataDir}`);
  }

  const csvFiles = fs.readdirSync(dataDir).filter(file => file.endsWith('.csv'));

  if (csvFiles.length === 0) {
    throw new Error(`No CSV files found in ${dataDir}`);
  }

  console.log(`\n📁 Found ${csvFiles.length} CSV file(s):`);
  csvFiles.forEach(file => console.log(`   - ${file}`));
  console.log('');

  const allPackages: Array<{ id: string; [key: string]: any }> = [];

  for (const csvFile of csvFiles) {
    const filePath = path.join(dataDir, csvFile);
    const fileContent = fs.readFileSync(filePath, 'utf-8');

    try {
      const records = parse(fileContent, {
        columns: true, // First row is header
        skip_empty_lines: true,
        trim: true,
        cast: (value, context) => {
          // Cast 'order' column to number if present
          if (context.column === 'order' && value) {
            const num = parseInt(value, 10);
            return isNaN(num) ? 0 : num;
          }
          return value;
        },
      });

      console.log(`✓ Parsed ${csvFile}: ${records.length} record(s)`);

      // Validate and transform records
      for (const record of records) {
        // Required fields
        if (!record.id || !record.name || !record.category || !record.description || !record.cost) {
          console.warn(`⚠️  Skipping invalid record in ${csvFile}:`, record);
          continue;
        }

        // Clean and transform the record
        const packageData: any = {
          id: record.id.trim(),
          name: record.name.trim(),
          category: record.category.trim(),
          description: record.description.trim(),
          cost: record.cost.trim(),
          status: record.status?.trim() || 'active',
          order: record.order || 0,
        };

        // Optional fields
        if (record.tier) {
          packageData.tier = record.tier.trim();
        }

        if (record.service_type) {
          packageData.service_type = record.service_type.trim();
        }

        allPackages.push(packageData);
      }
    } catch (error) {
      console.error(`❌ Error parsing ${csvFile}:`, error);
      throw error;
    }
  }

  console.log(`\n📦 Total packages to seed: ${allPackages.length}\n`);
  return allPackages;
}

// Main seed function
async function seedPackages() {
  console.log('\n🌱 Starting packages seed from CSV files...\n');

  try {
    // Initialize Firebase
    initializeFirebase();

    // Read and parse CSV files
    const packages = readCSVFiles();

    const db = getFirestore();
    const packagesRef = db.collection('packages');

    let created = 0;
    let skipped = 0;

    // Process each package
    for (const packageData of packages) {
      const { id, ...data } = packageData;
      const docRef = packagesRef.doc(id);

      // Check if package already exists
      const doc = await docRef.get();

      if (doc.exists) {
        console.log(`⚠️  Package "${id}" already exists - skipping`);
        skipped++;
      } else {
        // Create new package with timestamps
        await docRef.set({
          ...data,
          created_at: FieldValue.serverTimestamp(),
          updated_at: FieldValue.serverTimestamp(),
        });
        console.log(`✓ Created: ${id} (${data.name}) [${data.category}]`);
        created++;
      }
    }

    // Summary
    console.log('\n📊 Seed Summary:');
    console.log(`   Created: ${created}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total: ${packages.length}\n`);

    console.log('✅ Packages seed completed successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding packages:', error);
    console.error('\nMake sure:');
    console.error('  1. CSV files exist in public/data/');
    console.error('  2. CSV files have required columns: id, name, category, description, cost');
    console.error('  3. Environment variables are set in .env.local\n');
    process.exit(1);
  }
}

// Run the seed function
seedPackages();
