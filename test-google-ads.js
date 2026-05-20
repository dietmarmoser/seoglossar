require('dotenv').config();
const { GoogleAdsApi } = require('google-ads-api');

async function testAPI() {
  console.log('\n🧪 Teste Google Keyword Planner API...\n');
  
  // 1. Credentials prüfen
  console.log('📋 Credentials-Check:');
  const requiredEnvVars = [
    'GOOGLE_ADS_CLIENT_ID',
    'GOOGLE_ADS_CLIENT_SECRET',
    'GOOGLE_ADS_REFRESH_TOKEN',
    'GOOGLE_ADS_DEVELOPER_TOKEN',
    'GOOGLE_ADS_CUSTOMER_ID'
  ];
  
  let allPresent = true;
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      console.log(`❌ ${envVar} fehlt in .env`);
      allPresent = false;
    } else {
      const value = process.env[envVar];
      const displayValue = value.length > 20 ? value.substring(0, 20) + '...' : value;
      console.log(`✓ ${envVar}: ${displayValue}`);
    }
  }
  
  if (!allPresent) {
    console.error('\n❌ Fehler: Nicht alle Credentials vorhanden!');
    process.exit(1);
  }
  
  console.log('\n✓ Alle Credentials vorhanden\n');
  
  // 2. API-Client initialisieren
  console.log('🔧 Initialisiere Google Ads API Client...');
  try {
    const client = new GoogleAdsApi({
      client_id: process.env.GOOGLE_ADS_CLIENT_ID,
      client_secret: process.env.GOOGLE_ADS_CLIENT_SECRET,
      developer_token: process.env.GOOGLE_ADS_DEVELOPER_TOKEN,
    });

    const customer = client.Customer({
      customer_id: process.env.GOOGLE_ADS_CUSTOMER_ID,
      refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN,
    });
    
    console.log('✓ API Client erfolgreich initialisiert\n');
    
    // 3. Test-Keyword abfragen
    const testKeyword = 'SEO Optimierung';
    console.log(`🔍 Teste Keyword-Abfrage für: "${testKeyword}"`);
    console.log('   Sprache: Deutsch (de)');
    console.log('   Region: Deutschland (DE)\n');
    
    const response = await customer.keywordPlanIdeas.generateKeywordIdeas({
      keyword_seed: {
        keywords: [testKeyword],
      },
      language: 'languageConstants/1001', // German
      geo_target_constants: ['geoTargetConstants/2276'], // Germany
      keyword_plan_network: 'GOOGLE_SEARCH',
    });

    if (!response || response.length === 0) {
      console.warn('⚠️  Keine Daten für Keyword zurückgegeben');
      console.log('   Das kann normal sein für Keywords mit geringem Suchvolumen\n');
      process.exit(0);
    }

    const result = response[0];
    const metrics = result.keyword_idea_metrics;

    console.log('✅ Erfolgreiche API-Abfrage!\n');
    console.log('📊 Ergebnis:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔍 Keyword:', result.text || testKeyword);
    console.log('📈 Suchvolumen:', (metrics.avg_monthly_searches || 0).toLocaleString(), 'pro Monat');
    console.log('🎯 Wettbewerb:', metrics.competition || 'UNKNOWN');
    console.log('📊 Wettbewerbsindex:', metrics.competition_index || 0);
    
    const lowCpc = metrics.low_top_of_page_bid_micros ? metrics.low_top_of_page_bid_micros / 1000000 : 0;
    const highCpc = metrics.high_top_of_page_bid_micros ? metrics.high_top_of_page_bid_micros / 1000000 : 0;
    
    console.log('💰 CPC (niedrig):', lowCpc.toFixed(2), '€');
    console.log('💰 CPC (hoch):', highCpc.toFixed(2), '€');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log('🎉 Test erfolgreich abgeschlossen!');
    console.log('✅ Google Keyword Planner API ist voll funktionsfähig\n');
    
  } catch (error) {
    console.error('\n❌ Fehler bei API-Abfrage:', error.message);
    
    if (error.message.includes('invalid_grant')) {
      console.error('\n⚠️  Refresh Token ist abgelaufen oder ungültig!');
      console.error('📝 Bitte generiere einen neuen Token über:');
      console.error('   https://developers.google.com/oauthplayground\n');
    } else if (error.message.includes('RESOURCE_EXHAUSTED')) {
      console.error('\n⚠️  API-Limit erreicht!');
      console.error('📝 Warte 24 Stunden oder implementiere Rate-Limiting\n');
    } else {
      console.error('\n💡 Weitere Details:', error);
    }
    
    process.exit(1);
  }
}

// Test starten
testAPI()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Unerwarteter Fehler:', error.message);
    process.exit(1);
  });
