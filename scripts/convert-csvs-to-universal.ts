/**
 * Convert Legacy CSVs to Universal Package Format
 *
 * Converts all 4 source CSVs to a universal package format for import.
 *
 * Usage:
 *   tsx scripts/convert-csvs-to-universal.ts
 *
 * Reads from:
 *   - /Users/mostafa/Downloads/Visorboard Database - Freelance & Fractional (1).csv
 *   - /Users/mostafa/Downloads/Visorboard Database - AI Assistants (1).csv
 *   - /Users/mostafa/Downloads/Visorboard Database - Tool Implementation (1).csv
 *   - /Users/mostafa/Downloads/Visorboard Database - Bundles (1).csv
 *
 * Outputs to:
 *   - public/data/packages-universal.csv
 */

import { parse } from 'csv-parse/sync';
import * as fs from 'fs';
import * as path from 'path';

// Universal Package Format
interface UniversalPackage {
  id: string;
  name: string;
  category: string;
  tier?: string;
  description: string;
  cost: string;
  service_type: 'freelance' | 'fractional' | 'ai-assistant' | 'tool-implementation' | 'bundle';
  order: number;
  status: 'active' | 'draft' | 'archived';
}

// Helper: Generate slug ID from text
function generateId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// Helper: Clean and format cost
function formatCost(cost: string | undefined): string {
  if (!cost || cost === '' || cost === '$0.00' || cost === '0') {
    return 'Contact for pricing';
  }

  // Remove extra commas and clean up
  let cleaned = cost.replace(/,/g, '');

  // If it doesn't start with $, add it
  if (!cleaned.startsWith('$') && !cleaned.toLowerCase().includes('from')) {
    cleaned = `$${cleaned}`;
  }

  return cleaned.trim();
}

// Process Freelance & Fractional CSV
function processFreelanceFractional(filePath: string): UniversalPackage[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const records = parse(content, { columns: true, skip_empty_lines: true, trim: true });

  const packages: UniversalPackage[] = [];
  const categoryOrder: Record<string, number> = {};

  for (const record of records) {
    // Skip empty rows
    if (!record.Category || !record.Service || !record.Description) {
      continue;
    }

    const category = record.Category.trim();
    const service = record.Service.trim();
    const tier = record.Tier?.trim() || '';
    const label = record.Label?.trim() || '';

    // Determine service type from Label column
    const serviceType = label.toLowerCase() === 'fractional' ? 'fractional' : 'freelance';

    // Generate name
    const name = tier ? `${service} - ${tier}` : service;

    // Generate ID
    const id = generateId(`${category}-${service}-${tier}`);

    // Track order per category
    if (!categoryOrder[category]) {
      categoryOrder[category] = 0;
    }
    categoryOrder[category]++;

    packages.push({
      id,
      name,
      category,
      tier: tier || undefined,
      description: record.Description.trim(),
      cost: formatCost(record['Vendor Cost']),
      service_type: serviceType,
      order: categoryOrder[category],
      status: 'active',
    });
  }

  return packages;
}

// Process AI Assistants CSV
function processAIAssistants(filePath: string): UniversalPackage[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const records = parse(content, { columns: true, skip_empty_lines: true, trim: true });

  const packages: UniversalPackage[] = [];
  const categoryOrder: Record<string, number> = {};

  for (const record of records) {
    // Skip empty rows or foundational agent (not a package)
    if (!record.Category || !record.Agent || record.Agent === 'Foundational Agent') {
      continue;
    }

    const category = record.Category.trim();
    const agent = record.Agent.trim();
    const useCases = record['Use Cases']?.trim() || '';

    // Generate ID
    const id = generateId(`${category}-${agent}`);

    // Track order per category
    if (!categoryOrder[category]) {
      categoryOrder[category] = 0;
    }
    categoryOrder[category]++;

    packages.push({
      id,
      name: agent,
      category,
      description: useCases || `AI-powered ${agent} assistant for ${category} tasks`,
      cost: 'Contact for pricing',
      service_type: 'ai-assistant',
      order: categoryOrder[category],
      status: 'active',
    });
  }

  return packages;
}

// Process Tool Implementation CSV
function processToolImplementation(filePath: string): UniversalPackage[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const records = parse(content, { columns: true, skip_empty_lines: true, trim: true });

  const packages: UniversalPackage[] = [];
  const categoryOrder: Record<string, number> = {};

  for (const record of records) {
    // Skip empty rows
    if (!record.Category || !record.Service || !record.Description) {
      continue;
    }

    const category = record.Category.trim();
    const service = record.Service.trim();
    const toolProvider = record['Tool Provider']?.trim() || '';

    // Generate name with tool provider if available
    const name = toolProvider ? `${service} (${toolProvider})` : service;

    // Generate ID
    const id = generateId(`${category}-${service}`);

    // Track order per category
    if (!categoryOrder[category]) {
      categoryOrder[category] = 0;
    }
    categoryOrder[category]++;

    packages.push({
      id,
      name,
      category,
      description: record.Description.trim(),
      cost: formatCost(record['Impl.  Cost']),
      service_type: 'tool-implementation',
      order: categoryOrder[category],
      status: 'active',
    });
  }

  return packages;
}

// Process Bundles CSV
function processBundles(filePath: string): UniversalPackage[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const records = parse(content, { columns: true, skip_empty_lines: true, trim: true });

  const packages: UniversalPackage[] = [];
  let order = 0;

  for (const record of records) {
    // Skip empty rows
    if (!record.Category || !record.Bundles || !record['What It Includes']) {
      continue;
    }

    const category = record.Category.trim();
    const bundleName = record.Bundles.trim();

    // Generate ID
    const id = generateId(`bundle-${bundleName}`);

    order++;

    packages.push({
      id,
      name: bundleName,
      category,
      description: record['What It Includes'].trim(),
      cost: formatCost(record.Cost),
      service_type: 'bundle',
      order,
      status: 'active',
    });
  }

  return packages;
}

// Main conversion function
async function convertAll() {
  console.log('\n🔄 Converting CSVs to Universal Format...\n');

  const downloadsPath = '/Users/mostafa/Downloads';
  const outputPath = path.resolve(process.cwd(), 'public/data/packages-universal.csv');

  let allPackages: UniversalPackage[] = [];

  // Process each CSV
  try {
    console.log('📁 Processing Freelance & Fractional...');
    const freelance = processFreelanceFractional(
      path.join(downloadsPath, 'Visorboard Database - Freelance & Fractional (1).csv')
    );
    console.log(`   ✓ ${freelance.length} packages`);
    allPackages = [...allPackages, ...freelance];
  } catch (error) {
    console.error('   ❌ Error:', error);
  }

  try {
    console.log('📁 Processing AI Assistants...');
    const aiAssistants = processAIAssistants(
      path.join(downloadsPath, 'Visorboard Database - AI Assistants (1).csv')
    );
    console.log(`   ✓ ${aiAssistants.length} packages`);
    allPackages = [...allPackages, ...aiAssistants];
  } catch (error) {
    console.error('   ❌ Error:', error);
  }

  try {
    console.log('📁 Processing Tool Implementation...');
    const tools = processToolImplementation(
      path.join(downloadsPath, 'Visorboard Database - Tool Implementation (1).csv')
    );
    console.log(`   ✓ ${tools.length} packages`);
    allPackages = [...allPackages, ...tools];
  } catch (error) {
    console.error('   ❌ Error:', error);
  }

  try {
    console.log('📁 Processing Bundles...');
    const bundles = processBundles(
      path.join(downloadsPath, 'Visorboard Database - Bundles (1).csv')
    );
    console.log(`   ✓ ${bundles.length} packages`);
    allPackages = [...allPackages, ...bundles];
  } catch (error) {
    console.error('   ❌ Error:', error);
  }

  // Generate CSV output
  console.log('\n📝 Generating universal CSV...');

  const headers = 'id,name,category,tier,description,cost,service_type,order,status';
  const rows = allPackages.map(pkg => {
    const escapeCsv = (str: string) => `"${str.replace(/"/g, '""')}"`;

    return [
      pkg.id,
      escapeCsv(pkg.name),
      pkg.category,
      pkg.tier || '',
      escapeCsv(pkg.description),
      escapeCsv(pkg.cost),
      pkg.service_type,
      pkg.order,
      pkg.status,
    ].join(',');
  });

  const csvContent = [headers, ...rows].join('\n');

  // Write to file
  fs.writeFileSync(outputPath, csvContent, 'utf-8');

  console.log(`\n✅ Successfully converted ${allPackages.length} packages!`);
  console.log(`📄 Output: ${outputPath}\n`);

  // Summary by category
  const byCategory = allPackages.reduce((acc, pkg) => {
    acc[pkg.category] = (acc[pkg.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  console.log('📊 Summary by Category:');
  Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)
    .forEach(([category, count]) => {
      console.log(`   ${category}: ${count}`);
    });

  // Summary by service type
  const byServiceType = allPackages.reduce((acc, pkg) => {
    acc[pkg.service_type] = (acc[pkg.service_type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  console.log('\n📊 Summary by Service Type:');
  Object.entries(byServiceType).forEach(([type, count]) => {
    console.log(`   ${type}: ${count}`);
  });

  console.log('');
}

// Run conversion
convertAll().catch(error => {
  console.error('\n❌ Conversion failed:', error);
  process.exit(1);
});
