/**
 * Export Vector Store Markdown
 *
 * Exports all active packages from Firestore to a markdown file for OpenAI Vector Store.
 *
 * Usage:
 *   npm run export:vector-store
 *
 * Output:
 *   .temp/vector-store/packages.md
 *
 * Requirements:
 *   - FIREBASE_SERVICE_ACCOUNT_KEY in .env.local
 *   - NEXT_PUBLIC_FIREBASE_PROJECT_ID in .env.local
 */

import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// Package interface
interface Package {
  id: string;
  name: string;
  category: string;
  tier?: string;
  description: string;
  cost: string;
  service_type?: string;
  order?: number;
  status: string;
}

// Initialize Firebase Admin
function initializeFirebase() {
  if (getApps().length > 0) {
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
}

// Fetch all active packages from Firestore
async function fetchPackages(): Promise<Package[]> {
  const db = getFirestore();
  const snapshot = await db.collection('packages').where('status', '==', 'active').get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  } as Package));
}

// Group packages by category
function groupByCategory(packages: Package[]): Record<string, Package[]> {
  return packages.reduce((acc, pkg) => {
    if (!acc[pkg.category]) {
      acc[pkg.category] = [];
    }
    acc[pkg.category].push(pkg);
    return acc;
  }, {} as Record<string, Package[]>);
}

// Generate markdown content
function generateMarkdown(packagesByCategory: Record<string, Package[]>): string {
  const lines: string[] = [];

  // Header
  lines.push('# Visorboard Service Packages');
  lines.push('');
  lines.push('This document contains all available service packages for semantic search.');
  lines.push('');
  lines.push('---');
  lines.push('');

  // Sort categories alphabetically
  const sortedCategories = Object.keys(packagesByCategory).sort();

  for (const category of sortedCategories) {
    const packages = packagesByCategory[category];

    // Category header
    lines.push(`## ${category}`);
    lines.push('');

    // Sort packages by order within category
    const sortedPackages = packages.sort((a, b) => (a.order || 0) - (b.order || 0));

    for (const pkg of sortedPackages) {
      // Package name with tier if exists
      const packageTitle = pkg.tier ? `${pkg.name}` : pkg.name;
      lines.push(`### ${packageTitle}`);
      lines.push('');

      // Metadata
      lines.push(`- **ID:** ${pkg.id}`);

      if (pkg.service_type) {
        lines.push(`- **Type:** ${pkg.service_type}`);
      }

      if (pkg.tier) {
        lines.push(`- **Tier:** ${pkg.tier}`);
      }

      lines.push('');

      // Description
      lines.push(`**Description:** ${pkg.description}`);
      lines.push('');

      // Separator
      lines.push('---');
      lines.push('');
    }
  }

  return lines.join('\n');
}

// Main export function
async function exportVectorStore() {
  console.log('\n📦 Exporting packages for Vector Store...\n');

  try {
    // Initialize Firebase
    initializeFirebase();
    console.log('✓ Firebase Admin initialized');

    // Fetch packages
    console.log('✓ Fetching active packages from Firestore...');
    const packages = await fetchPackages();
    console.log(`✓ Found ${packages.length} active packages`);

    // Group by category
    const packagesByCategory = groupByCategory(packages);
    const categoryCount = Object.keys(packagesByCategory).length;
    console.log(`✓ Grouped into ${categoryCount} categories`);

    // Generate markdown
    console.log('✓ Generating markdown...');
    const markdown = generateMarkdown(packagesByCategory);

    // Ensure output directory exists
    const outputDir = path.resolve(process.cwd(), '.temp/vector-store');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Write to file
    const outputPath = path.join(outputDir, 'packages.md');
    fs.writeFileSync(outputPath, markdown, 'utf-8');

    // Summary
    console.log('\n✅ Export complete!');
    console.log(`📄 Output: ${outputPath}`);
    console.log(`📊 Total: ${packages.length} packages across ${categoryCount} categories\n`);
    console.log('📋 Next steps:');
    console.log('   1. Review the generated markdown file');
    console.log('   2. Upload to OpenAI Vector Store via dashboard');
    console.log('   3. Attach Vector Store to your Assistant\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Export failed:', error);
    process.exit(1);
  }
}

// Run export
exportVectorStore();
