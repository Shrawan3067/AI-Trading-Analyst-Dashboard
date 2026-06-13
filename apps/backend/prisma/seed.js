import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Seed EnergyPrice data
  const energyPrices = [];
  const regions = ['DE', 'FR', 'NL', 'BE', 'AT'];
  const now = new Date();
  
  for (let i = 0; i < 100; i++) {
    const timestamp = new Date(now.getTime() - i * 3600000); // Hourly data for last 100 hours
    regions.forEach(region => {
      energyPrices.push({
        region,
        price: 50 + Math.random() * 100, // Random price between 50-150 EUR/MWh
        currency: 'EUR',
        unit: 'MWh',
        timestamp,
        source: 'EPEX',
      });
    });
  }
  
  await prisma.energyPrice.createMany({
    data: energyPrices,
    skipDuplicates: true,
  });
  console.log(`Created ${energyPrices.length} EnergyPrice records`);

  // Seed GasPrice data
  const gasPrices = [];
  for (let i = 0; i < 100; i++) {
    const timestamp = new Date(now.getTime() - i * 3600000);
    regions.forEach(region => {
      gasPrices.push({
        region,
        price: 30 + Math.random() * 40, // Random price between 30-70 EUR/MWh
        currency: 'EUR',
        unit: 'MWh',
        timestamp,
        source: 'TTF',
      });
    });
  }
  
  await prisma.gasPrice.createMany({
    data: gasPrices,
    skipDuplicates: true,
  });
  console.log(`Created ${gasPrices.length} GasPrice records`);

  // Seed CarbonPrice data
  const carbonPrices = [];
  for (let i = 0; i < 100; i++) {
    const timestamp = new Date(now.getTime() - i * 3600000);
    carbonPrices.push({
      region: 'EU',
      price: 50 + Math.random() * 30, // Random price between 50-80 EUR/ton
      currency: 'EUR',
      unit: 'ton',
      timestamp,
      source: 'EEX',
    });
  }
  
  await prisma.carbonPrice.createMany({
    data: carbonPrices,
    skipDuplicates: true,
  });
  console.log(`Created ${carbonPrices.length} CarbonPrice records`);

  // Seed DemandForecast data
  const demandForecasts = [];
  for (let i = 0; i < 48; i++) {
    const forecastDate = new Date(now.getTime() + i * 3600000); // Next 48 hours
    regions.forEach(region => {
      demandForecasts.push({
        region,
        demand: 40000 + Math.random() * 20000, // Random demand between 40-60 GW
        unit: 'MW',
        forecastDate,
        forecastHorizon: i,
        model: 'LSTM',
        confidence: 0.8 + Math.random() * 0.15, // Confidence between 0.8-0.95
        timestamp: now,
      });
    });
  }
  
  await prisma.demandForecast.createMany({
    data: demandForecasts,
    skipDuplicates: true,
  });
  console.log(`Created ${demandForecasts.length} DemandForecast records`);

  // Seed SupplyForecast data
  const supplyForecasts = [];
  for (let i = 0; i < 48; i++) {
    const forecastDate = new Date(now.getTime() + i * 3600000);
    regions.forEach(region => {
      supplyForecasts.push({
        region,
        supply: 45000 + Math.random() * 20000, // Random supply between 45-65 GW
        unit: 'MW',
        forecastDate,
        forecastHorizon: i,
        model: 'XGBoost',
        confidence: 0.75 + Math.random() * 0.2, // Confidence between 0.75-0.95
        timestamp: now,
      });
    });
  }
  
  await prisma.supplyForecast.createMany({
    data: supplyForecasts,
    skipDuplicates: true,
  });
  console.log(`Created ${supplyForecasts.length} SupplyForecast records`);

  // Seed MarketForecast data for electricity and gas
  const marketForecasts = [];
  for (let i = 0; i < 48; i++) {
    const forecastDate = new Date(now.getTime() + i * 3600000);
    regions.forEach(region => {
      marketForecasts.push({
        type: 'electricity',
        region,
        predictedValue: 50 + Math.random() * 100, // Random price between 50-150 EUR/MWh
        forecastDate,
        model: 'LSTM',
        accuracy: 0.85 + Math.random() * 0.1, // Accuracy between 0.85-0.95
      });
      marketForecasts.push({
        type: 'gas',
        region,
        predictedValue: 30 + Math.random() * 40, // Random price between 30-70 EUR/MWh
        forecastDate,
        model: 'XGBoost',
        accuracy: 0.8 + Math.random() * 0.15, // Accuracy between 0.8-0.95
      });
    });
  }
  
  await prisma.marketForecast.createMany({
    data: marketForecasts,
    skipDuplicates: true,
  });
  console.log(`Created ${marketForecasts.length} MarketForecast records`);

  // Seed Alert data
  const alerts = [
    {
      type: 'PRICE_THRESHOLD',
      severity: 'HIGH',
      title: 'Electricity Price Alert',
      description: 'Electricity price exceeded 120 EUR/MWh in DE region',
      region: 'DE',
      threshold: 120,
      currentValue: 125,
      status: 'ACTIVE',
    },
    {
      type: 'DEMAND_SPIKE',
      severity: 'MEDIUM',
      title: 'Demand Spike Alert',
      description: 'Unusual demand spike detected in FR region',
      region: 'FR',
      threshold: 60000,
      currentValue: 62000,
      status: 'ACTIVE',
    },
    {
      type: 'VOLATILITY_HIGH',
      severity: 'LOW',
      title: 'Gas Volatility Alert',
      description: 'Gas price volatility above normal range',
      region: 'EU',
      threshold: 15,
      currentValue: 18,
      status: 'RESOLVED',
    },
  ];
  
  for (const alert of alerts) {
    await prisma.marketAlert.create({
      data: alert,
    });
  }
  console.log(`Created ${alerts.length} MarketAlert records`);

  // Seed Report data
  const reports = [
    {
      title: 'Daily Market Summary',
      summary: 'Overview of daily energy market movements',
      content: 'Detailed analysis of electricity, gas, and carbon prices across European markets.',
      reportDate: new Date(now.getTime() - 86400000),
      author: 'System',
      tags: ['daily', 'market', 'summary'],
      isPublished: true,
    },
    {
      title: 'Weekly Analysis Report',
      summary: 'Weekly market trends and forecasts',
      content: 'Comprehensive weekly analysis including demand forecasts and supply outlook.',
      reportDate: new Date(now.getTime() - 604800000),
      author: 'System',
      tags: ['weekly', 'analysis', 'forecast'],
      isPublished: true,
    },
  ];
  
  for (const report of reports) {
    await prisma.marketReport.create({
      data: report,
    });
  }
  console.log(`Created ${reports.length} MarketReport records`);

  // Seed User data
  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@energytrading.com' },
    update: {},
    create: {
      email: 'demo@energytrading.com',
      password: hashedPassword,
      firstName: 'Demo',
      lastName: 'User',
      role: 'ADMIN',
      isActive: true,
      emailVerified: true,
    },
  });
  console.log(`Created User record: ${user.email}`);

  // Seed Document data
  const documents = [
    {
      title: 'Market Analysis Q1 2024',
      filename: 'market_analysis_q1_2024.pdf',
      fileType: 'pdf',
      fileSize: 1024000,
      content: 'This document contains comprehensive market analysis for Q1 2024, including electricity price trends, gas market dynamics, and carbon emission trading insights.',
      uploadedBy: user.id,
      metadata: {
        uploadedAt: new Date().toISOString(),
        category: 'market-analysis',
      },
    },
    {
      title: 'Renewable Energy Report',
      filename: 'renewable_energy_report.pdf',
      fileType: 'pdf',
      fileSize: 2048000,
      content: 'Detailed report on renewable energy adoption, solar and wind capacity growth, and future projections for the European energy market.',
      uploadedBy: user.id,
      metadata: {
        uploadedAt: new Date().toISOString(),
        category: 'renewable-energy',
      },
    },
  ];
  
  for (const doc of documents) {
    await prisma.document.create({
      data: doc,
    });
  }
  console.log(`Created ${documents.length} Document records`);

  // Seed ChatSession data
  const chatSession1 = await prisma.chatSession.create({
    data: {
      userId: user.id,
      title: 'Electricity Price Analysis',
    },
  });
  
  await prisma.chatMessage.createMany({
    data: [
      {
        sessionId: chatSession1.id,
        role: 'user',
        content: 'What are the current electricity price trends?',
      },
      {
        sessionId: chatSession1.id,
        role: 'assistant',
        content: 'Based on recent data, electricity prices have shown an upward trend of 15% over the past week, driven by increased demand and reduced renewable generation.',
      },
    ],
  });

  const chatSession2 = await prisma.chatSession.create({
    data: {
      userId: user.id,
      title: 'Gas Market Inquiry',
    },
  });
  
  await prisma.chatMessage.createMany({
    data: [
      {
        sessionId: chatSession2.id,
        role: 'user',
        content: 'How are gas prices performing?',
      },
      {
        sessionId: chatSession2.id,
        role: 'assistant',
        content: 'Gas prices have remained relatively stable with minor fluctuations. The current average price is €45/MWh, with expectations of moderate increase in the coming months.',
      },
    ],
  });
  console.log(`Created 2 ChatSession records with messages`);

  // Seed AuditLog data
  const auditLogs = [
    {
      userId: user.id,
      action: 'USER_LOGIN',
      resource: 'Auth',
      details: { ip: '::1', userAgent: 'Mozilla/5.0' },
    },
    {
      userId: user.id,
      action: 'DASHBOARD_VIEWED',
      resource: 'Dashboard',
      details: { timestamp: new Date().toISOString() },
    },
    {
      userId: user.id,
      action: 'ANALYTICS_VIEWED',
      resource: 'Analytics',
      details: { period: 'daily', region: 'DE' },
    },
  ];
  
  for (const log of auditLogs) {
    await prisma.auditLog.create({
      data: log,
    });
  }
  console.log(`Created ${auditLogs.length} AuditLog records`);

  console.log('Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
