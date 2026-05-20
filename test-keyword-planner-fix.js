require('dotenv').config();
const { GoogleAdsApi } = require('google-ads-api');

console.log('\n🔧 Google Keyword Planner - Diagnose & Test\n');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

// 1. Credentials Check
console.log('📋 Schritt 1: Credentials Check');
const credentials = {
  clientId: process.env.GOOGLE_ADS_CLIENT_ID,
  clientSecret: process.env.GOOGLE_ADS_CLIENT_SECRET,
  refreshToken: process.env.GOOGLE_ADS_REFRESH_TOKEN,
  developerToken: process.env.GOOGLE_ADS_DEVELOPER_TOKEN,
  customerId: process.env.GOOGLE_ADS_CUSTOMER_ID,
};

for (const [key, value] of Object.entries(credentials)) {
  if (!value) {
    console.log(`❌ ${key} fehlt!`);
    process.exit(1);
  }
  const display = value.length > 25 ? value.substring(0, 25) + '...' : value;
  console.log(`✓ ${key}: ${display}`);
}
console.log('\n✅ Alle Credentials vorhanden\n');

// 2. Test verschiedene Customer ID Formate
async function testAPI() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('📋 Schritt 2: API Client Test\n');

  try {
    // Variante 1: Standard Format (ohne Bindestriche)
    console.log('🧪 Test 1: Customer ID ohne Bindestriche:', credentials.customerId);
    
    const client = new GoogleAdsApi({
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
      developer_token: credentials.developerToken,
    });

    const customer = client.Customer({
      customer_id: credentials.customerId,
      refresh_token: credentials.refreshToken,
    });

    console.log('✓ API Client erfolgreich initialisiert\n');
    console.log('🔍 Teste Keyword-Abfrage: "SEO"...\n');

    const response = await customer.keywordPlanIdeas.generateKeywordIdeas({
      keyword_seed: {
        keywords: ['SEO'],
      },
      language: 'languageConstants/1001', // German
      geo_target_constants: ['geoTargetConstants/2276'], // Germany
      keyword_plan_network: 'GOOGLE_SEARCH',
    });

    if (!response || response.length === 0) {
      console.log('⚠️  API gibt keine Daten zurück');
      console.log('   Das kann normal sein bei Keywords mit geringem Volumen\n');
      return;
    }

    const result = response[0];
    const metrics = result.keyword_idea_metrics;

    console.log('✅ API-Abfrage erfolgreich!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 ERGEBNISSE:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('🔍 Keyword:', result.text || 'SEO');
    console.log('📈 Suchvolumen:', (metrics.avg_monthly_searches || 0).toLocaleString('de-DE'));
    console.log('🎯 Wettbewerb:', metrics.competition || 'UNKNOWN');
    console.log('📊 Wettbewerbsindex:', metrics.competition_index || 0);
    
    const lowCpc = metrics.low_top_of_page_bid_micros ? (metrics.low_top_of_page_bid_micros / 1000000).toFixed(2) : '0.00';
    const highCpc = metrics.high_top_of_page_bid_micros ? (metrics.high_top_of_page_bid_micros / 1000000).toFixed(2) : '0.00';
    
    console.log('💰 CPC (niedrig):', lowCpc, '€');
    console.log('💰 CPC (hoch):', highCpc, '€');
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('🎉 TEST ERFOLGREICH!');
    console.log('✅ Google Keyword Planner API ist voll funktionsfähig\n');

  } catch (error) {
    console.error('\n❌ FEHLER BEI API-ABFRAGE:\n');
    console.error('Fehlertyp:', error.constructor.name);
    
    // Detaillierte Fehleranalyse
    if (error.errors && Array.isArray(error.errors)) {
      console.error('\n📋 Fehlerdetails:');
      error.errors.forEach((err, i) => {
        console.error(`  ${i+1}. Message: ${err.message}`);
        console.error(`     Error Code:`, err.error_code);
      });
    }
    
    if (error.request_id) {
      console.error('\n🔍 Request ID:', error.request_id);
    }

    // Spezifische Fehlerbehandlung
    const errorStr = String(error);
    if (errorStr.includes('invalid_grant') || errorStr.includes('Invalid grant')) {
      console.error('\n⚠️  REFRESH TOKEN PROBLEM:');
      console.error('   Der Refresh Token ist abgelaufen oder ungültig!');
      console.error('\n📝 Lösung:');
      console.error('   1. Gehe zu: https://developers.google.com/oauthplayground');
      console.error('   2. Wähle "Google Ads API" → "https://www.googleapis.com/auth/adwords"');
      console.error('   3. Klicke "Authorize APIs" und logge Dich ein');
      console.error('   4. Klicke "Exchange authorization code for tokens"');
      console.error('   5. Kopiere den neuen "Refresh Token"\n');
    } else if (errorStr.includes('Invalid customer ID')) {
      console.error('\n⚠️  CUSTOMER ID PROBLEM:');
      console.error('   Die Customer ID ist ungültig oder der Token passt nicht dazu!');
      console.error('\n📝 Lösung:');
      console.error('   1. Gehe zu: https://ads.google.com');
      console.error('   2. Prüfe die Customer ID oben rechts (Format: XXX-XXX-XXXX)');
      console.error('   3. Stelle sicher, dass der OAuth Token für diesen Account erstellt wurde\n');
    } else if (errorStr.includes('RESOURCE_EXHAUSTED')) {
      console.error('\n⚠️  API-LIMIT ERREICHT:');
      console.error('   Zu viele Anfragen in kurzer Zeit!');
      console.error('\n📝 Lösung:');
      console.error('   Warte 24 Stunden oder implementiere Rate-Limiting\n');
    } else {
      console.error('\n❓ Unbekannter Fehler:');
      console.error(error);
    }
    
    process.exit(1);
  }
}

// Test starten
testAPI()
  .then(() => {
    console.log('✅ Alle Tests abgeschlossen!\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Unerwarteter Fehler:', error.message || error);
    process.exit(1);
  });
