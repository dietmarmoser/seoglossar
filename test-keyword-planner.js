// Test-Script für Google Keyword Planner API
const { GoogleAdsApi } = require('google-ads-api');
require('dotenv/config');

async function testKeywordPlanner() {
  console.log('\n🧪 Starte Google Keyword Planner Test...\n');
  
  // 1. Credentials prüfen
  console.log('📋 Credentials-Check:');
  const requiredEnvVars = [
    'GOOGLE_ADS_CLIENT_ID',
    'GOOGLE_ADS_CLIENT_SECRET',
    'GOOGLE_ADS_REFRESH_TOKEN',
    'GOOGLE_ADS_DEVELOPER_TOKEN',
    'GOOGLE_ADS_CUSTOMER_ID'
  ];
  
  let missingVars = [];
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      console.log(`❌ ${envVar} fehlt`);
      missingVars.push(envVar);
    } else {
      console.log(`✓ ${envVar} vorhanden`);
    }
  }
  
  if (missingVars.length > 0) {
    console.error('\n❌ Fehler: Fehlende Credentials!');
    process.exit(1);
  }
  
  console.log('\n✓ Alle Credentials vorhanden\n');
  
  // 2. API Client initialisieren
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
    
    console.log('✓ API Client initialisiert\n');
    
    // 3. Test-Abfrage durchführen
    console.log('📊 Teste Keyword-Abfrage für: "SEO Optimierung"...\n');
    
    const testKeyword = 'SEO Optimierung';
    
    const response = await customer.keywordPlanIdeas.generateKeywordIdeas({
      keyword_seed: {
        keywords: [testKeyword],
      },
      language: 'languageConstants/1001', // Deutsch
      geo_target_constants: ['geoTargetConstants/2276'], // Deutschland
      keyword_plan_network: 'GOOGLE_SEARCH',
    });
    
    if (!response || response.length === 0) {
      console.log('⚠️  Keine Daten zurückgegeben (möglicherweise zu niedriges Suchvolumen)');
      console.log('✓ API-Verbindung funktioniert aber!\n');
      return;
    }
    
    const result = response[0];
    const metrics = result.keyword_idea_metrics;
    
    console.log('✅ Erfolgreiche Abfrage!\n');
    console.log('📊 Ergebnis für "' + testKeyword + '":');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔍 Keyword:', result.text || testKeyword);
    console.log('📈 Suchvolumen:', metrics.avg_monthly_searches?.toLocaleString() || 'N/A', 'pro Monat');
    console.log('🎯 Wettbewerb:', metrics.competition || 'N/A');
    console.log('💰 CPC (niedrig):', metrics.low_top_of_page_bid_micros ? (metrics.low_top_of_page_bid_micros / 1000000).toFixed(2) + ' €' : 'N/A');
    console.log('💰 CPC (hoch):', metrics.high_top_of_page_bid_micros ? (metrics.high_top_of_page_bid_micros / 1000000).toFixed(2) + ' €' : 'N/A');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log('🎉 Test erfolgreich abgeschlossen!\n');
    
  } catch (error) {
    console.error('\n❌ Fehler bei der API-Abfrage:');
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    if (error.message) {
      console.error('Fehlermeldung:', error.message);
    }
    
    if (error.errors) {
      console.error('\nDetails:');
      error.errors.forEach((err, i) => {
        console.error(`${i + 1}. ${err.message || err.error_code?.authorization_error || 'Unbekannter Fehler'}`);
      });
    }
    
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log('💡 Mögliche Lösungen:');
    console.log('   1. Prüfe die Credentials in der .env Datei');
    console.log('   2. Stelle sicher, dass der Developer Token aktiv ist');
    console.log('   3. Prüfe ob der Customer Account Zugriff hat');
    console.log('   4. Warte ein paar Minuten und versuche es erneut\n');
    
    process.exit(1);
  }
}

// Test starten
testKeywordPlanner()
  .then(() => {
    console.log('✅ Setup erfolgreich!\n');
    console.log('📚 Nächste Schritte:');
    console.log('   1. Lies die Anleitung: /home/ubuntu/seo_glossar_nextjs/KEYWORD_ANALYSE_ANLEITUNG.md');
    console.log('   2. Starte die App: cd ' + __dirname + ' && yarn dev');
    console.log('   3. Teste die Integration im Frontend\n');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Unerwarteter Fehler:', err);
    process.exit(1);
  });
