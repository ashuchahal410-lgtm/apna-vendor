import { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import {
  ArrowRight, BarChart3, Bell, CalendarDays, Camera, Check, ChevronDown,
  Clock3, Edit3, Heart, Languages, LocateFixed, MapPin, Menu, Navigation,
  Pause, Phone, Play, Search, Share2, ShoppingBag, Star, Store, Volume2,
  X, Navigation2, RotateCcw, UserRound, LockKeyhole, ShieldCheck, AlertTriangle,
  LogOut
} from 'lucide-react'
import { supabase, supabaseConfigured } from './lib/supabase'

const categories = [
  { id: 'vegetables', name: 'Vegetables', hindi: 'सब्ज़ी', icon: '🥦', color: '#dff5e8' },
  { id: 'fruits', name: 'Fruits', hindi: 'फल', icon: '🍎', color: '#ffe3d7' },
  { id: 'cobbler', name: 'Cobbler', hindi: 'मोची', icon: '👞', color: '#fff0cb' },
  { id: 'zip-lock', name: 'Zip / Chain Repair', hindi: 'चेन मरम्मत', icon: '🔗', color: '#edf1c9' },
  { id: 'utensils', name: 'Utensil Repair', hindi: 'बर्तन मरम्मत', icon: '🍲', color: '#f3dfcb' },
  { id: 'tailor', name: 'Tailor', hindi: 'दर्जी', icon: '🧵', color: '#eadff8' },
  { id: 'cycle', name: 'Cycle Repair', hindi: 'साइकिल मरम्मत', icon: '🚲', color: '#d8ecf4' },
  { id: 'electrical', name: 'Electrical Technician', hindi: 'इलेक्ट्रीशियन', icon: '⚡', color: '#fff0b8' },
  { id: 'street-food', name: 'Street Food', hindi: 'स्ट्रीट फूड', icon: '🌮', color: '#ffdcd1' },
  { id: 'tea', name: 'Tea Stall', hindi: 'चाय', icon: '☕', color: '#e9dccd' },
  { id: 'general', name: 'General', hindi: 'जनरल', icon: '🛒', color: '#dfe9ff' },
  { id: 'milk', name: 'Milk', hindi: 'दूध', icon: '🥛', color: '#d9f1f0' },
  { id: 'services', name: 'Other Services', hindi: 'अन्य सेवा', icon: '🧰', color: '#eadff8' },
]

const categoryTranslations = {
  en: { vegetables:'Vegetables', fruits:'Fruits', cobbler:'Cobbler', 'zip-lock':'Zip / Chain Repair', utensils:'Utensil Repair', tailor:'Tailor', cycle:'Cycle Repair', electrical:'Electrical Technician', 'street-food':'Street Food', tea:'Tea Stall', general:'General', milk:'Milk', services:'Other Services' },
  hi: { vegetables:'सब्ज़ी', fruits:'फल', cobbler:'मोची', 'zip-lock':'ज़िप / चेन मरम्मत', utensils:'बर्तन मरम्मत', tailor:'दर्जी', cycle:'साइकिल मरम्मत', electrical:'इलेक्ट्रीशियन', 'street-food':'स्ट्रीट फूड', tea:'चाय की दुकान', general:'जनरल सामान', milk:'दूध', services:'अन्य सेवाएँ' },
  pa: { vegetables:'ਸਬਜ਼ੀਆਂ', fruits:'ਫਲ', cobbler:'ਮੋਚੀ', 'zip-lock':'ਜ਼ਿਪ / ਚੇਨ ਮੁਰੰਮਤ', utensils:'ਬਰਤਨ ਮੁਰੰਮਤ', tailor:'ਦਰਜੀ', cycle:'ਸਾਈਕਲ ਮੁਰੰਮਤ', electrical:'ਇਲੈਕਟਰੀਸ਼ਿਅਨ', 'street-food':'ਸਟਰੀਟ ਫੂਡ', tea:'ਚਾਹ ਸਟਾਲ', general:'ਆਮ ਸਮਾਨ', milk:'ਦੂਧ', services:'ਹੋਰ ਸੇਵਾਵਾਂ' },
  bn: { vegetables:'সবজি', fruits:'ফল', cobbler:'মুচি', 'zip-lock':'Zip / Chain মেরামত', utensils:'পাত্র মেরামত', tailor:'দর্জি', cycle:'সাইকেল মেরামত', electrical:'ইলেকট্রিশিয়ান', 'street-food':'স্ট্রিট ফুড', tea:'চায়ের দোকান', general:'সাধারণ পণ্য', milk:'দুধ', services:'অন্যান্য সেবা' },
  mr: { vegetables:'भाज्या', fruits:'फळे', cobbler:'मोची', 'zip-lock':'झिप / चेन दुरुस्ती', utensils:'भांडी दुरुस्ती', tailor:'शिंपी', cycle:'सायकल दुरुस्ती', electrical:'इलेक्ट्रीशियन', 'street-food':'स्ट्रीट फूड', tea:'चहाची गाडी', general:'सामान्य वस्तू', milk:'दूध', services:'इतर सेवा' },
  gu: { vegetables:'શાકભાજી', fruits:'ફળો', cobbler:'મોચી', 'zip-lock':'ઝિપ / ચેઇન मरम्मત', utensils:'વાસણ मरम्मत', tailor:'દરજી', cycle:'સાયકલ मरम्मत', electrical:'ઇલેક્ટ્રિશિયન', 'street-food':'સ્ટ્રીટ ફૂડ', tea:'ચાની દુકાન', general:'સામાન્ય વસ્તુઓ', milk:'દૂધ', services:'અન્ય સેવાઓ' },
  ta: { vegetables:'காய்கறிகள்', fruits:'பழங்கள்', cobbler:'தையற்காரர்', 'zip-lock':'ஜிப் / சங்கிலி பழுது', utensils:'பாத்திர பழுது', tailor:'தையல்காரர்', cycle:'சைக்கிள் பழுது', electrical:'மின்சார தொழில்நுட்பர்', 'street-food':'தெரு உணவு', tea:'தேநீர் கடை', general:'பொதுப் பொருட்கள்', milk:'பால்', services:'பிற சேவைகள்' },
  te: { vegetables:'కూరగాయలు', fruits:'పండ్లు', cobbler:'చప్పల మేస్త్రీ', 'zip-lock':'జిప్ / చైన్ మరమ్మత్తు', utensils:'పాత్రల మరమ్మత్తు', tailor:'దర్జీ', cycle:'సైకిల్ మరమ్మత్తు', electrical:'ఎలెక్ట్రిషియన్', 'street-food':'స్ట్రీట్ ఫుడ్', tea:'టీ స్టాల్', general:'సాధారణ వస్తువులు', milk:'పాలు', services:'ఇతర సేవలు' },
  kn: { vegetables:'ತರಕಾರಿಗಳು', fruits:'ಹಣ್ಣುಗಳು', cobbler:'ಚಮ್ಮಾರ', 'zip-lock':'ಝಿಪ್ / ಸರಣಿ मरम्मತ', utensils:'ಪಾತ್ರೆ मरम्मತ', tailor:'ದರ್ಜಿ', cycle:'ಸೈಕಲ್ मरम्मत', electrical:'ಎಲೆಕ್ಟ್ರೀಷಿಯನ್', 'street-food':'ಸ್ಟ್ರೀಟ್ ಫುಡ್', tea:'ಚಹಾ ಅಂಗಡಿ', general:'ಸಾಮಾನ್ಯ ಸರಕು', milk:'ಹಾಲು', services:'ಇತರೆ ಸೇವೆಗಳು' },
  ml: { vegetables:'പലചരക്ക്', fruits:'പഴങ്ങൾ', cobbler:'ചർമ്മമരാമത്ത്', 'zip-lock':'സിപ്പ് / ചെയിൻ मरാമത്ത്', utensils:'പാത്ര मरാമത്ത്', tailor:'ദർജി', cycle:'സൈക്കിൾ मरാമത്ത്', electrical:'ഇലക്ട്രീഷ്യൻ', 'street-food':'സ്ട്രീറ്റ് ഫുഡ്', tea:'ചായക്കട', general:'പൊതുസാധനങ്ങൾ', milk:'പാൽ', services:'മറ്റ് സേവനങ്ങൾ' },
}

const wordTranslations = {
  hi: { 'Fresh':'ताज़ा','Sabzi':'सब्ज़ी','Vegetable':'सब्ज़ी','Vegetables':'सब्ज़ियाँ','Fruit':'फल','Fruits':'फल','House':'हाउस','Shop':'दुकान','Market':'बाज़ार','Road':'रोड','Roadside':'सड़क किनारे','Sector':'सैक्टर','near':'के पास','Near':'पास','old':'पुराना','Old':'पुराना','Park':'पार्क','Street':'गली','Lane':'गलियारा','Point':'प्वाइंट','Works':'वर्क्स','Repair':'मरम्मत','Chain':'चेन','Zip':'ज़िप','Utensil':'बर्तन','Tailor':'दर्जी','Tailoring':'दर्जी','Boutique':'बुटीक','Cycle':'साइकिल','Mechanic':'मैकेनिक','Electric':'इलेक्ट्रिक','Electrical':'इलेक्ट्रीकल','Wireman':'वायरमैन','General':'जनरल','Store':'स्टोर','Milk':'दूध','Corner':'कॉर्नर','Junction':'जंक्शन','Phalwala':'फलवाला','Mochi':'मोची','Sohna':'सोहना','Civil':'सिविल','Lines':'लाइनें','Sushant':'सुशांत','Lok':'लोक','Jacobpura':'जैकबपुरा','Gurugram':'गुरुग्राम','Haryana':'हरियाणा','reviews':'समीक्षाएं','Available':'उपलब्ध','now':'अभी','Closed':'बंद','Location':'स्थान','Moving':'चलता हुआ','minutes':'मिनट','ago':'पहले','Demo':'डेमो','profile':'प्रोफ़ाइल','Founders':' संस्थापक','Founded by':'स्थापित','Community':'समुदाय','Initial Launch City':'प्रारंभिक लॉन्च शहर','Near me':'मेरे पास','View on map':'नक्शे पर देखें','View GPS demo':'GPS डेमो देखें','Track location':'स्थान ट्रैक करें','Contact':'संपर्क','Call Vendor':'विक्रेता को कॉल करें','Trusted by your neighbourhood':'आपके मोहल्ले पर भरोसा','Share your experience...':'अपना अनुभव साझा करें...' },
  pa: { 'Fresh':'ਤाज़ਾ','Sabzi':'ਸਬਜ਼ੀਆਂ','Fruit':'ਫਲ','Fruits':'ਫਲ','House':'ਘਰ','Shop':'ਦੋਕਾਨ','Market':'ਬਾਜ਼ਾਰ','Road':'ਸੜਕ','Roadside':'ਸੜਕ ਪਾਸੇ','Sector':'ਸੈਕਟਰ','near':'ਨੇੜੇ','Near':'ਨੇੜੇ','Old':'ਪੁਰਾਣਾ','Park':'ਪਾਰਕ','Lane':'ਗਲੀ','Repair':'ਮੁਰੰਮਤ','Works':'ਵਰਕਸ','Cycle':'ਸਾਈਕਲ','Mechanic':'ਮਕੈਨਿਕ','Store':'ਸਟੋਰ','Milk':'ਦੂਧ','Location':'ਟਿਕਾਣा','Moving':'ਮੂਵਿੰਗ','reviews':'ਰੀਵিউ','Available':'ਉਪਲਬਧ','Closed':'ਬੰਦ','Gurugram':'ਗੁਰਗਾਅੰਵ','Haryana':'ਹਰਿਆਣਾ','Community':'ਕਮਿਉਨਿਟੀ','Founded by':'ਸਥਾਪਕ','View on map':'ਨਕਸ਼ੇ ਉੱਤੇ ਵੇਖੋ','Contact':'ਸੰਪਰਕ','Call Vendor':'ਵਿਕਰੇਤਾ ਨੂੰ ਕਾਲ ਕਰੋ','Share your experience...':'ਆਪਣਾ ਤਜਰਬਾ ਸਾਂਝਾ ਕਰੋ' },
  bn: { 'Fresh':'তাজা','Sabzi':'সবজি','Fruit':'ফল','Fruits':'ফল','House':'বাড়ি','Shop':'দোকান','Market':'বাজার','Road':'রোড','Roadside':'রাস্তায়','Sector':'সেক্টর','near':'কাছে','Near':'কাছে','Old':'পুরোনো','Park':'পার্ক','Lane':'গলি','Repair':'মেরামত','Works':'কারখানা','Cycle':'সাইকেল','Mechanic':'মিস্ত্রি','Store':'দোকান','Milk':'দুধ','Location':'লোকেশন','Moving':'চলমান','reviews':'রিভিউ','Available':'উপলব্ধ','Closed':'বন্ধ','Gurugram':'গুরুগ্রাম','Haryana':'হরিয়ানা','Community':'সম্প্রদায়','Founded by':'প্রতিষ্ঠাতা','View on map':'মানচিত্রে দেখুন','Contact':'যোগাযোগ','Call Vendor':'বিক্রেতাকে কল করুন','Share your experience...':'আপনার অভিজ্ঞতা বলুন' },
  mr: { 'Fresh':'ताज्या','Sabzi':'भाज्या','Fruit':'फळ','Fruits':'फळे','House':'हाउस','Shop':'दुकान','Market':'बाजार','Road':'रोड','Roadside':'रस्त्याच्या बाजूला','Sector':'सेक्टर','near':'जवळ','Near':'जवळ','Old':'जुना','Park':'उद्यान','Lane':'गल्ली','Repair':'दुरुस्ती','Works':'वर्क्स','Cycle':'सायकल','Mechanic':'मेकॅनिक','Store':'स्टोअर','Milk':'दूध','Location':'स्थान','Moving':'हलणारा','reviews':'पुनरावलोकने','Available':'उपलब्ध','Closed':'बंद','Gurugram':'गुरुग्राम','Haryana':'हरियाणा','Community':'समुदाय','Founded by':'स्थापक','View on map':'नकाशावर पहा','Contact':'संपर्क','Call Vendor':'विक्रेताला कॉल करा','Share your experience...':'तुमचा अनुभव सांगा' },
  gu: { 'Fresh':'તાજું','Sabzi':'શાક','Fruit':'ફળ','Fruits':'ફળો','House':'હાઉસ','Shop':'દુકાન','Market':'બજાર','Road':'રોડ','Roadside':'રોડ સાઇડ','Sector':'સેક્ટર','near':'નજીક','Near':'નજીક','Old':'જૂનું','Park':'પાર્ક','Lane':'ગલી','Repair':'मरम्मત','Works':'વર્ક્સ','Cycle':'સાયકલ','Mechanic':'મિકેનિક','Store':'સ્ટોર','Milk':'દૂધ','Location':'સ્થાન','Moving':'ખસેડાયેલ','reviews':'સમીક્ષાઓ','Available':'ઉપલબ્ધ','Closed':'બંધ','Gurugram':'ગુરુગ્રામ','Haryana':'હરિયાણા','Community':'સમુદાય','Founded by':'સ્થાપકો','View on map':'નકશા પર જુઓ','Contact':'સંપર્ક','Call Vendor':'વિક્રેતાને કૉલ કરો','Share your experience...':'તમારો અનુભવ જણાવો' },
  ta: { 'Fresh':'புதிய','Sabzi':'காய்கறி','Fruit':'பழம்','Fruits':'பழங்கள்','House':'வீடு','Shop':'கடை','Market':'சந்தை','Road':'சாலை','Roadside':'சாலையோரம்','Sector':'பிரிவு','near':'அருகில்','Near':'அருகில்','Old':'பழைய','Park':'பூங்கா','Lane':'சந்து','Repair':'பழுது','Works':'வேலைப்பாடு','Cycle':'சைக்கிள்','Mechanic':'மெக்கானிக்','Store':'கடை','Milk':'பால்','Location':'இடம்','Moving':'நகரும்','reviews':'விமர்சனங்கள்','Available':'கிடைக்கும்','Closed':'மூடப்பட்டுள்ளது','Gurugram':'குருகிராம்','Haryana':'ஹரியானா','Community':'சமூகம்','Founded by':'நிறுவியவர்கள்','View on map':'வரைபடத்தில் காண்க','Contact':'தொடர்பு','Call Vendor':'விற்பனையாளரை அழைக்கவும்','Share your experience...':'உங்கள் அனுபவத்தை பகிருங்கள்' },
  te: { 'Fresh':'తాజా','Sabzi':'కూరగాయ','Fruit':'పండు','Fruits':'పండ్లు','House':'హౌస్','Shop':'షాప్','Market':'మార్కెట్','Road':'రోడ్','Roadside':'రోడ్డు పక్కన','Sector':'సెక్టార్','near':'దగ్గర','Near':'దగ్గర','Old':'పాత','Park':'పార్క్','Lane':'లేన్లో','Repair':'మరమ్మత్తు','Works':'వర్క్స్','Cycle':'సైకిల్','Mechanic':'మెకానిక్','Store':'స్టోర్','Milk':'పాలు','Location':'స్థానం','Moving':'కదులుతోంది','reviews':'సమీక్షలు','Available':'అందుబాటులో','Closed':'మూసివేయబడింది','Gurugram':'గురుగ్రామ్','Haryana':'హర్యానా','Community':'సమాజం','Founded by':'స్థాపకులు','View on map':'మ్యాప్లో చూడండి','Contact':'సంప్రదించండి','Call Vendor':'విక్రేతకు కాల్ చేయండి','Share your experience...':'మీ అనుభవాన్ని పంచుకోండి' },
  kn: { 'Fresh':'ತಾಜಾ','Sabzi':'ತರಕಾರಿ','Fruit':'ಹಣ್ಣು','Fruits':'ಹಣ್ಣುಗಳು','House':'ಹೌಸ್','Shop':'ಅಂಗಡಿ','Market':'ಮಾರುಕಟ್ಟೆ','Road':'ರಸ್ತೆ','Roadside':'ರಸ್ತೆಯ ಪಕ್ಕ','Sector':'ಸೆಕ್ಟರ್','near':'ಹತ್ತಿರ','Near':'ಹತ್ತಿರ','Old':'ಹಳೆಯ','Park':'ಉದ್ಯಾನ','Lane':'ಬೀದಿ','Repair':'मरಮ್ಮತ','Works':'ವರ್ಕ್ಸ್','Cycle':'ಸೈಕಲ್','Mechanic':'ಮೆಕಾನಿಕ್','Store':'ಅಂಗಡಿ','Milk':'ಹಾಲು','Location':'ಸ್ಥಳ','Moving':'ಚಲಿಸುತ್ತಿದೆ','reviews':'ವಿಮರ್ಶೆಗಳು','Available':'ಲಭ್ಯ','Closed':'ಮುಚ್ಚಲಾಗಿದೆ','Gurugram':'ಗುರುಗ್ರಾಮ್','Haryana':'ಹರಿಯಾಣ','Community':'ಸಮುದಾಯ','Founded by':'ಸ್ಥಾಪಕರು','View on map':'ನಕ್ಷೆಯಲ್ಲಿ ನೋಡಿ','Contact':'ಸಂಪರ್ಕ','Call Vendor':'வिक्रೇತரை ಕರೆ ಮಾಡಿ','Share your experience...':'ನಿಮ್ಮ ಅನುಭವ ಹಂಚಿಕೊಳ್ಳಿ' },
  ml: { 'Fresh':'പുതിയത്','Sabzi':'പച്ചക്കറി','Fruit':'പഴം','Fruits':'പഴങ്ങൾ','House':'ഹൗസ്','Shop':'കട','Market':'മാർക്കറ്റ്','Road':'റോഡ്','Roadside':'റോഡോരം','Sector':'സെക്ടർ','near':'അടുത്ത്','Near':'അടുത്ത്','Old':'പഴയ','Park':'പാർക്ക്','Lane':'സന്ദർഭം','Repair':'मरാമത്ത്','Works':'വർക്സ്','Cycle':'സൈക്കിൾ','Mechanic':'മെക്കാനിക്','Store':'കട','Milk':'പാൽ','Location':'സ്ഥലം','Moving':'ചലിക്കുന്നു','reviews':'അവലോകനങ്ങൾ','Available':'ലഭ്യമാണ്','Closed':'അടച്ചിരിക്കുന്നു','Gurugram':'ഗുരുഗ്രാം','Haryana':'ഹരിയാണ','Community':'സമൂഹം','Founded by':'സ്ഥാപകർ','View on map':'മാപ്പിൽ കാണുക','Contact':'ബന്ധപ്പെടുക','Call Vendor':'വിൽപ്പനക്കാരനെ വിളിക്കുക','Share your experience...':'അനുഭവം പങ്കിടുക' },
}

function translateText(text, language) {
  if (!text || language === 'en') return text
  let result = String(text)
  const words = wordTranslations[language] || {}
  Object.entries(words).sort((a,b) => b[0].length - a[0].length).forEach(([from,to]) => {
    result = result.replaceAll(from, to)
  })
  return result
}

function collectReadableText(language) {
  const page = document.querySelector('.customer-page, .register-page, .vendor-dashboard')
  if (!page) return ''

  if (page.classList.contains('customer-page')) {
    const finalHeading = uiTranslations[language]?.['Find the vendor you need,'] || 'Find the vendor you need'
    const finalCategoryLabel = language === 'hi' ? 'श्रेणियाँ'
      : language === 'pa' ? 'ਸ਼੍ਰੇਣੀਆਂ'
      : language === 'bn' ? 'বিভাগ'
      : language === 'mr' ? 'श्रेणी'
      : language === 'gu' ? 'શ્રેણીઓ'
      : language === 'ta' ? 'வகைகள்'
      : language === 'te' ? 'వర్గాలు'
      : language === 'kn' ? 'ವರ್ಗಗಳು'
      : language === 'ml' ? 'വിഭാഗങ്ങൾ'
      : 'Categories'

    const oldCategoryNames = []
    const oldVendorDetails = []
    const oldSeenCategories = new Set()
    const oldSeenVendors = new Set()

    categories.forEach(category => {
      const name = categoryTranslations[language]?.[category.id] || category.name
      if (!oldSeenCategories.has(name.toLowerCase())) {
        oldSeenCategories.add(name.toLowerCase())
        oldCategoryNames.push(name)
      }
    })

    sampleVendors.forEach(vendor => {
      const name = translateText(vendor.name, language)
      const address = translateText(vendor.address, language)
      const key = name.toLowerCase()
      if (!oldSeenVendors.has(key)) {
        oldSeenVendors.add(key)
        oldVendorDetails.push(`${name}, ${address}, ${vendor.distance}`)
      }
    })

    const vendorLabel = language === 'hi' ? 'विक्रेता'
      : language === 'pa' ? 'ਵਿਕਰੇਤਾ'
      : language === 'bn' ? 'বিক্রেতা'
      : language === 'mr' ? 'विक्रेते'
      : language === 'gu' ? 'વિક્રેતા'
      : language === 'ta' ? 'விற்பனையாளர்கள்'
      : language === 'te' ? 'విక్రేతలు'
      : language === 'kn' ? 'ವिक्रೇತರು'
      : language === 'ml' ? 'വിൽപ്പനക്കാർ'
      : 'Vendors'

    const locationWords = language === 'hi' ? 'स्थान'
      : language === 'pa' ? 'ਟਿਕਾਣਾ'
      : language === 'bn' ? 'লোকেশন'
      : language === 'mr' ? 'स्थान'
      : language === 'gu' ? 'સ્થાન'
      : language === 'ta' ? 'இடம்'
      : language === 'te' ? 'స్థానం'
      : language === 'kn' ? 'ಸ್ಥಳ'
      : language === 'ml' ? 'സ്ഥലം'
      : 'Location'

    const vendorDetailsWithLocation = vendorDetails.map(detail => detail.replace(/, ([^,]+), ([0-9.]+ km)$/,
      `, ${locationWords}: $1, $2`))

    const oldHeading = uiTranslations[language]?.['Find the vendor you need,'] || 'Find the vendor you need'
    const oldCategoryLabel = language === 'hi' ? 'श्रेणियाँ'
      : language === 'pa' ? 'ਸ਼੍ਰੇਣੀਆਂ'
      : language === 'bn' ? 'বিভাগ'
      : language === 'mr' ? 'श्रेणी'
      : language === 'gu' ? 'શ્રેણીઓ'
      : language === 'ta' ? 'வகைகள்'
      : language === 'te' ? 'వర్గాలు'
      : language === 'kn' ? 'वर्गಗಳು'
      : language === 'ml' ? 'വിഭാഗങ്ങൾ'
      : 'Categories'
    const finalCategoryNames = []
    const finalSeenCategories = new Set()
    categories.forEach(category => {
      const name = categoryTranslations[language]?.[category.id] || category.name
      if (!finalSeenCategories.has(name.toLowerCase())) {
        finalSeenCategories.add(name.toLowerCase())
        finalCategoryNames.push(name)
      }
    })

    const activeCategory = document.querySelector('.category-card.active strong')?.textContent?.trim()
    const locationWord = language === 'hi' ? 'स्थान'
      : language === 'pa' ? 'ਟਿਕਾਣਾ'
      : language === 'bn' ? 'লোকেশন'
      : language === 'mr' ? 'स्थान'
      : language === 'gu' ? 'સ્થાન'
      : language === 'ta' ? 'இடம்'
      : language === 'te' ? 'స్థానం'
      : language === 'kn' ? 'ಸ್ಥಳ'
      : language === 'ml' ? 'സ്ഥലം'
      : 'Location'
    const distanceWord = language === 'hi' ? 'दूरी'
      : language === 'bn' ? 'দূরত্ব'
      : language === 'mr' ? 'अंतर'
      : language === 'gu' ? 'અંતર'
      : language === 'ta' ? 'தூரம்'
      : language === 'te' ? 'దూరం'
      : language === 'kn' ? 'ದೂರ'
      : language === 'ml' ? 'ദൂരം'
      : 'Distance'
    const visibleDetails = Array.from(document.querySelectorAll('.vendor-card')).map(card => {
      const name = card.querySelector('.vendor-title h3')?.textContent?.trim()
      const address = card.querySelector('.vendor-location')?.textContent?.replace(/\s+/g, ' ').trim()
      const distance = card.textContent.match(/\b\d+(?:\.\d+)?\s*km\b/i)?.[0]
      if (!name) return ''
      return `${name}. ${locationWord}: ${address || ''}. ${distanceWord}: ${distance || ''}`
    }).filter(Boolean)

    const selectedCard = document.querySelector('.vendor-card.selected')
    const selectedName = selectedCard?.querySelector('.vendor-title h3')?.textContent?.trim()
    const selectedAddress = selectedCard?.querySelector('.vendor-location')?.textContent?.replace(/\s+/g, ' ').trim()
    const selectedDistance = selectedCard?.textContent.match(/\b\d+(?:\.\d+)?\s*km\b/i)?.[0]

    const selectedVendorText = selectedName
      ? `${selectedName}. ${locationWord}: ${selectedAddress || ''}. ${distanceWord}: ${selectedDistance || ''}`
      : ''

    return [
      (uiTranslations[language]?.['Find the vendor you need,'] || 'Find the vendor you need'),
      (() => {
        const names = categories.map(category =>
          categoryTranslations[language]?.[category.id] || category.name
        )
        const uniqueNames = [...new Set(names)]
        const label = language === 'hi' ? 'श्रेणियाँ'
          : language === 'pa' ? 'ਸ਼੍ਰੇਣੀਆਂ'
          : language === 'bn' ? 'বিভাগ'
          : language === 'mr' ? 'श्रेणी'
          : language === 'gu' ? 'શ્રેણીઓ'
          : language === 'ta' ? 'வகைகள்'
          : language === 'te' ? 'వర్గాలు'
          : language === 'kn' ? 'ವರ್ಗಗಳು'
          : language === 'ml' ? 'വിഭാഗങ്ങൾ'
          : 'Categories'
        return `${label}: ${uniqueNames.join(', ')}`
      })(),
      selectedVendorText,
    ].filter(Boolean).join('. ')
  }

  if (page.classList.contains('register-page')) {
    const heading = uiTranslations[language]?.['Create your vendor profile'] || 'Create your vendor profile'
    return heading
  }

  const heading = document.querySelector('.dashboard-header h1')?.textContent?.trim()
  const business = document.querySelector('.profile-banner h2')?.textContent?.trim()
  return [heading, business].filter(Boolean).join('. ')
}

const sampleVendors = [
  { id: 1, name: 'Sharma Fresh Sabzi', owner: 'Rakesh Sharma', category: 'vegetables', icon: '🥦', rating: 4.8, reviews: 124, distance: '0.4 km', lat: 28.4595, lng: 77.0266, available: true, price: '₹20–₹100', time: '6:00 AM – 10:00 PM', moving: false, address: 'Sector 14, near HUDA Market', phone: '+91 98765 40001', email: 'sharma.fresh@example.demo' },
  { id: 2, name: 'Meena Phalwala', owner: 'Meena Devi', category: 'fruits', icon: '🍎', rating: 4.9, reviews: 89, distance: '0.7 km', lat: 28.4621, lng: 77.0302, available: true, price: '₹30–₹150', time: '7:00 AM – 8:00 PM', moving: true, address: 'Old Railway Road', phone: '+91 98765 40002', email: 'meena.fruits@example.demo' },
  { id: 3, name: 'Mochi Ram Lal', owner: 'Ram Lal', category: 'cobbler', icon: '👞', rating: 4.6, reviews: 67, distance: '0.9 km', lat: 28.4548, lng: 77.0318, available: true, price: '₹30–₹200', time: '9:00 AM – 7:00 PM', moving: false, address: 'Sector 15 market', phone: '+91 98765 40003', email: 'ramlal.mochi@example.demo' },
  { id: 4, name: 'Gurgaon Momos Corner', owner: 'Suresh Kumar', category: 'street-food', icon: '🥟', rating: 4.7, reviews: 156, distance: '1.1 km', lat: 28.4567, lng: 77.0208, available: true, price: '₹20–₹100', time: '4:00 PM – 11:00 PM', moving: false, address: 'Sector 12 chowk', phone: '+91 98765 40004', email: 'momos.corner@example.demo' },
  { id: 5, name: 'Kuldeep Fruit Cart', owner: 'Kuldeep Singh', category: 'fruits', icon: '🍊', rating: 4.5, reviews: 52, distance: '1.3 km', lat: 28.4662, lng: 77.0218, available: false, price: '₹30–₹140', time: '6:30 AM – 9:00 PM', moving: true, address: 'Sushant Lok', phone: '+91 98765 40005', email: 'kuldeep.fruits@example.demo' },
  { id: 6, name: 'Chai & Pakoda Junction', owner: 'Bablu Yadav', category: 'tea', icon: '☕', rating: 4.8, reviews: 203, distance: '1.5 km', lat: 28.4518, lng: 77.0362, available: true, price: '₹10–₹80', time: '7:00 AM – 9:30 PM', moving: false, address: 'Sector 15 bus stand', phone: '+91 98765 40006', email: 'bablu.chai@example.demo' },
  { id: 7, name: 'Goyal Sabzi Centre', owner: 'Pawan Goyal', category: 'vegetables', icon: '🥬', rating: 4.7, reviews: 96, distance: '1.6 km', lat: 28.4608, lng: 77.0381, available: true, price: '₹25–₹120', time: '6:30 AM – 9:30 PM', moving: false, address: 'Sector 14 Dayal Market', phone: '+91 98765 40007', email: 'goyal.sabzi@example.demo' },
  { id: 8, name: 'Kisan Hari Sabzi', owner: 'Mohan Lal', category: 'vegetables', icon: '🫛', rating: 4.4, reviews: 48, distance: '1.8 km', lat: 28.4658, lng: 77.0338, available: false, price: '₹20–₹90', time: '7:00 AM – 8:00 PM', moving: true, address: 'Sector 16 roadside', phone: '+91 98765 40008', email: 'kisan.hari@example.demo' },
  { id: 9, name: 'Ritu Fruit House', owner: 'Ritu Sharma', category: 'fruits', icon: '🍉', rating: 4.6, reviews: 74, distance: '2.0 km', lat: 28.4498, lng: 77.0241, available: true, price: '₹40–₹180', time: '8:00 AM – 9:00 PM', moving: false, address: 'Sector 12, Bhim Nagar', phone: '+91 98765 40009', email: 'ritu.fruit@example.demo' },
  { id: 10, name: 'Janta Mochi Shop', owner: 'Vijay Kumar', category: 'cobbler', icon: '👢', rating: 4.5, reviews: 61, distance: '1.7 km', lat: 28.4526, lng: 77.0169, available: true, price: '₹40–₹220', time: '10:00 AM – 8:00 PM', moving: false, address: 'Civil Lines chowk', phone: '+91 98765 40010', email: 'janta.mochi@example.demo' },
  { id: 11, name: 'Nanu Chain & Zip Repair', owner: 'Nanu Khan', category: 'zip-lock', icon: '🔗', rating: 4.8, reviews: 86, distance: '0.8 km', lat: 28.4579, lng: 77.0345, available: true, price: '₹30–₹150', time: '9:00 AM – 8:00 PM', moving: false, address: 'Sector 15 Market', phone: '+91 98765 40011', email: 'nanu.repair@example.demo' },
  { id: 12, name: 'Mobile Zipwala', owner: 'Imran Sheikh', category: 'zip-lock', icon: '🧷', rating: 4.4, reviews: 39, distance: '1.9 km', lat: 28.4674, lng: 77.0277, available: true, price: '₹20–₹120', time: '10:00 AM – 7:30 PM', moving: true, address: 'Sohna Road', phone: '+91 98765 40012', email: 'imran.zip@example.demo' },
  { id: 13, name: 'Suraj Bartan Repair', owner: 'Suraj Prakash', category: 'utensils', icon: '🍲', rating: 4.7, reviews: 58, distance: '1.2 km', lat: 28.4632, lng: 77.0182, available: true, price: '₹50–₹300', time: '9:00 AM – 6:30 PM', moving: false, address: 'Rajiv Nagar', phone: '+91 98765 40013', email: 'suraj.bartan@example.demo' },
  { id: 14, name: 'Kalaiya Metal Mender', owner: 'Shiv Ram', category: 'utensils', icon: '🥘', rating: 4.3, reviews: 31, distance: '2.3 km', lat: 28.4511, lng: 77.0404, available: false, price: '₹80–₹350', time: '10:00 AM – 6:00 PM', moving: false, address: 'Old Gurugram', phone: '+91 98765 40014', email: 'shiv.metal@example.demo' },
  { id: 15, name: 'Neha Boutique Tailor', owner: 'Neha Sharma', category: 'tailor', icon: '🧵', rating: 4.9, reviews: 112, distance: '1.4 km', lat: 28.4494, lng: 77.0332, available: true, price: '₹100–₹800', time: '9:30 AM – 8:00 PM', moving: false, address: 'Sector 14 Shopping Lane', phone: '+91 98765 40015', email: 'neha.tailor@example.demo' },
  { id: 16, name: 'Rafiq Tailoring Point', owner: 'Rafiq Ahmed', category: 'tailor', icon: '✂️', rating: 4.6, reviews: 79, distance: '2.1 km', lat: 28.4638, lng: 77.0242, available: true, price: '₹80–₹700', time: '10:00 AM – 9:00 PM', moving: false, address: 'Shivaji Nagar', phone: '+91 98765 40016', email: 'rafiq.tailor@example.demo' },
  { id: 17, name: 'Desi Cycle Works', owner: 'Ajay Kumar', category: 'cycle', icon: '🚲', rating: 4.7, reviews: 105, distance: '0.6 km', lat: 28.4584, lng: 77.0228, available: true, price: '₹50–₹500', time: '8:00 AM – 8:00 PM', moving: false, address: 'Near Gurgaon Bus Stand', phone: '+91 98765 40017', email: 'ajay.cycle@example.demo' },
  { id: 18, name: 'Soni Cycle Mechanic', owner: 'Gopal Soni', category: 'cycle', icon: '🛠️', rating: 4.5, reviews: 44, distance: '1.8 km', lat: 28.4681, lng: 77.0327, available: true, price: '₹40–₹450', time: '9:00 AM – 7:00 PM', moving: true, address: 'Sector 17 Road', phone: '+91 98765 40018', email: 'gopal.cycle@example.demo' },
  { id: 19, name: 'Sharma Electric Works', owner: 'Deepak Sharma', category: 'electrical', icon: '⚡', rating: 4.8, reviews: 132, distance: '1.0 km', lat: 28.4557, lng: 77.0271, available: true, price: '₹150–₹1,500', time: '8:00 AM – 9:00 PM', moving: false, address: 'Sector 15 Part 1', phone: '+91 98765 40019', email: 'deepak.electric@example.demo' },
  { id: 20, name: 'Gurugram Wireman', owner: 'Arjun Yadav', category: 'electrical', icon: '🔌', rating: 4.6, reviews: 91, distance: '2.2 km', lat: 28.4604, lng: 77.0412, available: true, price: '₹100–₹1,200', time: '7:30 AM – 8:30 PM', moving: true, address: 'Jacobpura', phone: '+91 98765 40020', email: 'arjun.wire@example.demo' },
  { id: 21, name: 'Dilli Hatti Chaat', owner: 'Sunny Gupta', category: 'street-food', icon: '🥙', rating: 4.7, reviews: 188, distance: '1.5 km', lat: 28.4646, lng: 77.0201, available: true, price: '₹30–₹150', time: '3:00 PM – 10:30 PM', moving: true, address: 'Sector 14 Park', phone: '+91 98765 40021', email: 'sunny.chaat@example.demo' },
  { id: 22, name: 'Raju Kachori Wala', owner: 'Raju Verma', category: 'street-food', icon: '🫓', rating: 4.5, reviews: 143, distance: '2.4 km', lat: 28.4479, lng: 77.0288, available: false, price: '₹20–₹100', time: '8:00 AM – 12:00 PM', moving: false, address: 'Old DLF Colony', phone: '+91 98765 40022', email: 'raju.kachori@example.demo' },
  { id: 23, name: 'Anand General Store', owner: 'Anand Bansal', category: 'general', icon: '🛒', rating: 4.6, reviews: 76, distance: '0.9 km', lat: 28.4612, lng: 77.0294, available: true, price: '₹10–₹500', time: '7:00 AM – 10:00 PM', moving: false, address: 'Sector 14 Market', phone: '+91 98765 40023', email: 'anand.store@example.demo' },
  { id: 24, name: 'Gaonwala Fresh Milk', owner: 'Dinesh Jat', category: 'milk', icon: '🥛', rating: 4.9, reviews: 118, distance: '1.7 km', lat: 28.4535, lng: 77.0391, available: true, price: '₹25–₹120', time: '5:30 AM – 9:00 AM', moving: true, address: 'Sector 15 Extension', phone: '+91 98765 40024', email: 'dinesh.milk@example.demo' },
]

const translations = {
  en: { find: 'Find Vendors Near Me', register: 'Register Your Business', available: 'Available Near You', categories: 'Explore Categories', track: 'THELA TRACK', listen: 'Listen', search: 'Search vendor or area', customer: 'Find a Vendor', vendor: 'Join as Vendor' },
  hi: { find: 'मेरे पास विक्रेता खोजें', register: 'अपना व्यापार रजिस्टर करें', available: 'आपके पास उपलब्ध', categories: 'श्रेणियाँ देखें', track: 'THELA TRACK', listen: 'सुनें', search: 'विक्रेता या इलाका खोजें', customer: 'विक्रेता खोजें', vendor: 'विक्रेता के रूप में जुड़ें' },
  pa: { find: 'ਮੇਰੇ ਨੇੜੇ ਵਿੰਡਰ ਲੱਭੋ', register: 'ਆਪਣਾ ਵਪਾਰ ਰਜਿਸਟਰ ਕਰੋ', available: 'ਤੁਹਾਡੇ ਨੇੜੇ ਉਪਲਬਧ', categories: 'ਸ਼੍ਰੇਣੀਆਂ ਵੇਖੋ', track: 'THELA TRACK', listen: 'ਸੁਣੋ', search: 'ਵਿਕਰੇਤਾ ਜਾਂ ਇਲਾਕਾ ਲੱਭੋ', customer: 'ਵਿਕਰੇਤਾ ਲੱਭੋ', vendor: 'ਵਿਕਰੇਤਾ ਵਜੋਂ ਜੁੜੋ' },
  bn: { find: 'আমার কাছের বিক্রেতা খুঁজুন', register: 'আপনার ব্যবসা নিবন্ধন করুন', available: 'আপনার কাছে উপলব্ধ', categories: 'বিভাগ দেখুন', track: 'THELA TRACK', listen: 'শুনুন', search: 'বিক্রেতা বা এলাকা খুঁজুন', customer: 'বিক্রেতা খুঁজুন', vendor: 'বিক্রেতা হিসেবে যোগ দিন' },
  mr: { find: 'माझ्या जवळ विक्रेता शोधा', register: 'तुमचा व्यवसाय नोंदवा', available: 'तुमच्या जवळ उपलब्ध', categories: 'श्रेणी पहा', track: 'THELA TRACK', listen: 'ऐका', search: 'विक्रेता किंवा परिसर शोधा', customer: 'विक्रेता शोधा', vendor: 'विक्रेता म्हणून या' },
  gu: { find: 'મારી નજીકના વિક્રેતા શોધો', register: 'તમારું વ્યવસાય નોંધાવો', available: 'તમારી નજીક ઉપલબ્ધ', categories: 'શ્રેણીઓ જુઓ', track: 'THELA TRACK', listen: 'સાંભળો', search: 'વિક્રેતા અથવા વિસ્તાર શોધો', customer: 'વિક્રેતા શોધો', vendor: 'વિક્રेता તરીકે જોડાઓ' },
  ta: { find: 'என் அருகில் விற்பனையாளரைத் தேடு', register: 'உங்கள் வணிகத்தைப் பதிவு செய்யுங்கள்', available: 'உங்கள் அருகில் உள்ளது', categories: 'வகைகளைப் பாருங்கள்', track: 'THELA TRACK', listen: 'கேளுங்கள்', search: 'விற்பனையாளர் அல்லது பகுதி தேடல்', customer: 'விற்பனையாளரைத் தேடு', vendor: 'விற்பனையாளராக சேருங்கள்' },
  te: { find: 'నా దగ్గర విక్రేతను కనుగొనండి', register: 'మీ వ్యాపారాన్ని నమోదు చేయండి', available: 'మీ దగ్గర అందుబాటులో ఉంది', categories: 'వర్గాలను చూడండి', track: 'THELA TRACK', listen: 'వినండి', search: 'విక్రేత లేదా ప్రాంతం వెతకండి', customer: 'విక్రేతను కనుగొనండి', vendor: 'విక్రేతగా చేరండి' },
  kn: { find: 'ನನ್ನ ಹತ್ತಿರದ विक್ರೇತರನ್ನು ಹುಡುಕಿ', register: 'ನಿಮ್ಮ ವ್ಯವಹಾರವನ್ನು ನೋಂದಾಯಿಸಿ', available: 'ನಿಮ್ಮ ಹತ್ತಿರ ಲಭ್ಯವಿದೆ', categories: 'ವರ್ಗಗಳನ್ನು ವೀಕ್ಷಿಸಿ', track: 'THELA TRACK', listen: 'ಕೇಳಿ', search: 'ವिक्रेता ಅಥವಾ ಪ್ರದೇಶ ಹುಡುಕಿ', customer: 'ವಿಕ್ರೇತರನ್ನು ಹುಡುಕಿ', vendor: 'ವಿಕ್ರೇತರಾಗಿ ಸೇರಿ' },
  ml: { find: 'എന്റെ സമീപത്തെ വിൽപ്പനക്കാരെ കണ്ടെത്തുക', register: 'നിങ്ങളുടെ ബിസിനസ് രജിസ്റ്റർ ചെയ്യുക', available: 'നിങ്ങൾക്ക് സമീപം ലഭ്യമാണ്', categories: 'വിഭാഗങ്ങൾ കാണുക', track: 'THELA TRACK', listen: 'കേൾക്കുക', search: 'വിൽപ്പനക്കാരെയോ പ്രദേശമോ തിരയുക', customer: 'വിൽപ്പനക്കാരനെ കണ്ടെത്തുക', vendor: 'വിൽപ്പനക്കാരനായി ചേരുക' },
}

const uiTranslations = {
  en: {},
  hi: {
    'Gurugram, Haryana':'गुरुग्राम, हरियाणा','Find the vendor you need,':'अपने ज़रूरी विक्रेता को खोजें,','right nearby':'पास में ही','Fresh food, local services and trusted neighbourhood sellers—one map away.':'ताज़ा खाना, स्थानीय सेवाएँ और भरोसेमंद पड़ोस के विक्रेता—बस एक नक्शे की दूरी पर।','Near me':'पास में','Locating...':'खोज रहे हैं...','Available now':'अभी उपलब्ध','All vendors':'सभी विक्रेता','Sell on Apna Vendor':'अपना विक्रेता पर बेचें','Discover':'खोजें','View all':'सब देखें','vendors nearby':'पास में विक्रेता','Nearest first':'सबसे पास','Highest rated':'सबसे ज़्यादा रेटिंग','Moving':'चलता हुआ','Moving now':'अभी चल रहा है','Location':'स्थान','Contact':'संपर्क','Track location':'स्थान ट्रैक करें','View GPS demo':'GPS डेमो देखें','Call Vendor':'विक्रेता को कॉल करें','Contact not added':'संपर्क नहीं दिया गया','GPS demo':'GPS डेमो','Demo profile — phone number not provided':'डेमो प्रोफ़ाइल — फोन नंबर नहीं दिया गया','Demo profile — contact number not provided':'डेमो प्रोफ़ाइल — संपर्क नंबर नहीं दिया गया','View on map':'नक्शे पर देखें','Live demo':'लाइव डेमो','Find Your Moving Vendor':'अपना चलता हुआ विक्रेता खोजें','See the latest reported location of moving vendors. Manual updates are clearly marked and never use fake live GPS.':'चलते हुए विक्रेताओं का नवीनतम स्थान देखें। मैन्युअल अपडेट साफ़ दिखाए जाते हैं और नकली लाइव GPS नहीं होता।','Community':'समुदाय','Trusted by your neighbourhood':'आपके मोहल्ले का भरोसा','Share your experience...':'अपना अनुभव साझा करें...','Founded by':'स्थापकों','Gurugram, Haryana · Initial Launch City':'गुरुग्राम, हरियाणा · प्रारंभिक लॉन्च शहर','Vendor onboarding':'विक्रेता पंजीकरण','Join the neighbourhood network and help customers discover you easily.':'पड़ोस नेटवर्क से जुड़ें और ग्राहकों को आसानी से अपनी पहचान दिलाएँ।','Free digital profile':'मुफ़्त डिजिटल प्रोफ़ाइल','Direct customer calls':'सीधे ग्राहक कॉल','Moving vendor tracking':'चलते विक्रेता की ट्रैकिंग','Step 1 of 1':'चरण 1 का 1','Create your vendor profile':'अपना विक्रेता प्रोफ़ाइल बनाएँ','Full name*':'पूरा नाम*','Business name*':'व्यवसाय का नाम*','Mobile number*':'मोबाइल नंबर*','Business category':'व्यवसाय श्रेणी','Business description':'व्यवसाय विवरण','Current location*':'वर्तमान स्थान*','Operating hours':'खुलने का समय','Approximate price range':'अनुमानित कीमत सीमा','Vendor type':'विक्रेता प्रकार','Fixed':'स्थायी','Create Digital Profile':'डिजिटल प्रोफ़ाइल बनाएँ','Profile':'प्रोफ़ाइल','Insights':'जानकारी','Back to Finder':'खोज पर वापस जाएँ','Vendor dashboard':'विक्रेता डैशबोर्ड','Availability':'उपलब्धता','Today’s status':'आज की स्थिति','Unavailable':'उपलब्ध नहीं','Updated just now':'अभी अपडेट किया गया','Pricing':'कीमत','Approximate range':'अनुमानित सीमा','Vendor-provided estimate':'विक्रेता की अनुमानित कीमत','Customers':'ग्राहक','Your rating':'आपकी रेटिंग','Based on 124 reviews':'124 समीक्षाओं के आधार पर','Edit profile':'प्रोफ़ाइल बदलें','Profile active':'प्रोफ़ाइल सक्रिय','Share your location':'अपना स्थान साझा करें','Location sharing requires your permission.':'स्थान साझा करने के लिए आपकी अनुमति ज़रूरी है।','Update location':'स्थान अपडेट करें','This month':'इस महीने','Customer interest':'ग्राहकों की रुचि','Listen':'सुनें','Stop':'रोकें','Pause':'रुकें','Resume':'जारी रखें','Automatic voice':'अपने आप आवाज़','Open listen controls':'Listen नियंत्रण खोलें'
  },
  pa: {'Find the vendor you need,':'ਤੁਹਾਨੂੰ ਲੋੜੀਂਦਾ ਵਿਕਰੇਤਾ ਲੱਭੋ,','right nearby':'ਨੇੜੇ ਹੀ','Near me':'ਨੇੜੇ','Available now':'ਹੁਣ ਉਪਲਬਧ','All vendors':'ਸਾਰੇ ਵਿਕਰੇਤਾ','Discover':'ਖੋਜੋ','View all':'ਸਭ ਵੇਖੋ','Location':'ਟਿਕਾਣਾ','Contact':'ਸੰਪਰਕ','Call Vendor':'ਵਿਕਰੇਤਾ ਨੂੰ ਕਾਲ ਕਰੋ','Moving':'ਮੂਵਿੰਗ','Moving now':'ਹੁਣ ਚਲ ਰਿਹਾ ਹੈ','Listen':'ਸੁਣੋ','Pause':'ਰੋਕੋ','Resume':'ਜਾਰੀ ਰੱਖੋ','Stop':'ਬੰਦ ਕਰੋ','Profile':'ਪ੍ਰੋਫਾਈਲ','Insights':'ਸੂਝ','Back to Finder':'ਖੋਜ ਵੱਲ ਵਾਪਸ','Profile active':'ਪ੍ਰੋਫਾਈਲ ਸਰਗਰਮ','Vendor dashboard':'ਵਿਕਰੇਤਾ ਡੈਸ਼ਬੋਰਡ','Share your location':'ਆਪਣਾ ਟਿਕਾਣਾ ਸਾਂਝਾ ਕਰੋ','Update location':'ਟਿਕਾਣਾ ਅਪਡੇਟ ਕਰੋ','Community':'ਕਮਿਉਨਿਟੀ','Founded by':'ਸਥਾਪਕ','Gurugram, Haryana':'ਗੁਰਗਾਅੰਵ, ਹਰਿਆਣਾ'},
  bn: {'Find the vendor you need,':'যে বিক্রেতা চান, খুঁজুন','right nearby':'পাশেই','Near me':'আমার কাছে','Available now':'এখন উপলব্ধ','All vendors':'সব বিক্রেতা','Discover':'খুঁজুন','View all':'সব দেখুন','Location':'লোকেশন','Contact':'যোগাযোগ','Call Vendor':'বিক্রেতাকে কল করুন','Moving':'চলমান','Moving now':'এখন চলমান','Listen':'শুনুন','Pause':'বিরতি','Resume':'চালু করুন','Stop':'থামুন','Profile':'প্রোফাইল','Insights':'অন্তর্দৃষ্টি','Back to Finder':'ফিরে যান','Profile active':'প্রোফাইল সক্রিয়','Vendor dashboard':'বিক্রেতা ড্যাশবোর্ড','Share your location':'আপনার লোকেশন শেয়ার করুন','Update location':'লোকেশন আপডেট করুন','Community':'সম্প্রদায়','Founded by':'প্রতিষ্ঠাতা','Gurugram, Haryana':'গুরুগ্রাম, হরিয়ানা'},
  mr: {'Find the vendor you need,':'तुम्हाला हव्या असलेल्या विक्रेत्याला शोधा','right nearby':'जवळच','Near me':'माझ्या जवळ','Available now':'आता उपलब्ध','All vendors':'सर्व विक्रेते','Discover':'शोधा','View all':'सर्व पहा','Location':'स्थान','Contact':'संपर्क','Call Vendor':'विक्रेताला कॉल करा','Moving':'हलणारा','Moving now':'सध्या हलत आहे','Listen':'ऐका','Pause':'थांबवा','Resume':'पुन्हा सुरू करा','Stop':'थांबा','Profile':'प्रोफाइल','Insights':'माहिती','Back to Finder':'शोधाकडे परत','Profile active':'प्रोफाइल सक्रिय','Vendor dashboard':'विक्रेता डॅशबोर्ड','Share your location':'तुमचे स्थान शेअर करा','Update location':'स्थान अद्यतनित करा','Community':'समुदाय','Founded by':'स्थापक','Gurugram, Haryana':'गुरुग्राम, हरियाणा'},
  gu: {'Find the vendor you need,':'તમને જોઈએ એવા વિક્રેતાને શોધો','right nearby':'નજીકમાં','Near me':'મારી નજીક','Available now':'હમણાં ઉપલબ્ધ','All vendors':'બધા વિક્રेता','Discover':'શોધો','View all':'બધું જુઓ','Location':'સ્થાન','Contact':'સંપર્ક','Call Vendor':'વિક્રેતાને કૉલ કરો','Moving':'ખસેડાયેલ','Moving now':'હમણાં ખસી રહ્યું છે','Listen':'સાંભળો','Pause':'થોભો','Resume':'ફરી શરૂ કરો','Stop':'બંધ કરો','Profile':'પ્રોફાઇલ','Insights':'માહિતી','Back to Finder':'શોધ પર પાછા','Profile active':'પ્રોફાઇલ સક્રિય','Vendor dashboard':'વિક્રेता ડૅશબોર્ડ','Share your location':'તમારું સ્થાન શેર કરો','Update location':'સ્થાન અપડેટ કરો','Community':'સમુદાય','Founded by':'સ્થાપકો','Gurugram, Haryana':'ગુરુગ્રામ, હરિયાણા'},
  ta: {'Find the vendor you need,':'தேவையான விற்பனையாளரை கண்டறியுங்கள்','right nearby':'அருகிலேயே','Near me':'என் அருகில்','Available now':'இப்போது கிடைக்கிறது','All vendors':'அனைத்து விற்பனையாளர்கள்','Discover':'கண்டறி','View all':'அனைத்தையும் காட்டு','Location':'இடம்','Contact':'தொடர்பு','Call Vendor':'விற்பனையாளரை அழைக்கவும்','Moving':'நகரும்','Moving now':'இப்போது நகர்கிறது','Listen':'கேளுங்கள்','Pause':'நிறுத்து','Resume':'தொடரவும்','Stop':'நிறுத்து','Profile':'சுயவிவரம்','Insights':'புள்ளிவிவரம்','Back to Finder':'தேடலுக்குத் திரும்பு','Profile active':'சுயவிவரம் செயலில் உள்ளது','Vendor dashboard':'விற்பனையாளர் முகப்பு','Share your location':'உங்கள் இடத்தைப் பகிரவும்','Update location':'இடத்தை புதுப்பிக்கவும்','Community':'சமூகம்','Founded by':'நிறுவியவர்கள்','Gurugram, Haryana':'குருகிராம், ஹரியானா'},
  te: {'Find the vendor you need,':'మీకు కావలసిన విక్రేతను కనుగొనండి','right nearby':'దగ్గరలోనే','Near me':'నా దగ్గర','Available now':'ఇప్పుడు అందుబాటులో ఉంది','All vendors':'అన్ని విక్రేతలు','Discover':'కనుగొనండి','View all':'అన్నీ చూడండి','Location':'స్థానం','Contact':'సంప్రదించండి','Call Vendor':'విక్రేతకు కాల్ చేయండి','Moving':'కదులుతోంది','Moving now':'ఇప్పుడు కదులుతోంది','Listen':'వినండి','Pause':'ఆపు','Resume':'తిరిగి కొనసాగించు','Stop':'ఆపండి','Profile':'ప్రొఫైల్','Insights':'వివరాలు','Back to Finder':'శోధనకు తిరిగి వెళ్లండి','Profile active':'ప్రొఫైల్ актив్','Vendor dashboard':'విక్రేత డాష్బోర్డ్','Share your location':'మీ స్థానాన్ని పంచుకోండి','Update location':'స్థానాన్ని నవీకరించండి','Community':'సమాజం','Founded by':'స్థాపకులు','Gurugram, Haryana':'గురుగ్రామ్, హర్యానా'},
  kn: {'Find the vendor you need,':'ನಿಮಗೆ ಬೇಕಾದ विक್ರೇತೆಯನ್ನು ಹುಡುಕಿ','right nearby':'ಹತ್ತಿರದಲ್ಲೇ','Near me':'ನನ್ನ ಹತ್ತಿರ','Available now':'ಈಗ ಲಭ್ಯ','All vendors':'ಎಲ್ಲಾ विक್ರೇತರು','Discover':'ಹುಡುಕಿ','View all':'ಎಲ್ಲವನ್ನೂ ನೋಡಿ','Location':'ಸ್ಥಳ','Contact':'ಸಂಪರ್ಕ','Call Vendor':'வिक्रೇತரை ಕರೆ ಮಾಡಿ','Moving':'ಚಲಿಸುತ್ತಿದೆ','Moving now':'ಈಗ ಚಲಿಸುತ್ತಿದೆ','Listen':'ಕೇಳಿ','Pause':'ನಿಲ್ಲಿಸಿ','Resume':'ಮುಂದುವರಿಸಿ','Stop':'ನಿಲ್ಲಿಸಿ','Profile':'ಪ್ರೊಫೈಲ್','Insights':'ಮಾಹಿತಿ','Back to Finder':'ಹುಡುಕಿಗೆ ಹಿಂತಿರುಗಿ','Profile active':'ಪ್ರೊಫೈಲ್ सक्रिय','Vendor dashboard':'విక్రೇತಾ ಡ್ಯಾಶ್ಬೋರ್ಡ್','Share your location':'ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಹಂಚಿಕೊಳ್ಳಿ','Update location':'ಸ್ಥಳವನ್ನು ನವೀಕರಿಸಿ','Community':'ಸಮುದಾಯ','Founded by':'ಸ್ಥಾಪಕರು','Gurugram, Haryana':'ಗುರುಗ್ರಾಮ್, ಹರಿಯಾಣ'},
  ml: {'Find the vendor you need,':'നിങ്ങൾക്ക് വേണ്ട വിൽപ്പനക്കാരനെ കണ്ടെത്തുക','right nearby':'സമീപത്തുതന്നെ','Near me':'എന്റെ സമീപം','Available now':'ഇപ്പോൾ ലഭ്യം','All vendors':'എല്ലാ വിൽപ്പനക്കാരും','Discover':'കണ്ടെത്തുക','View all':'എല്ലാം കാണുക','Location':'സ്ഥലം','Contact':'ബന്ധപ്പെടുക','Call Vendor':'വിൽപ്പനക്കാരനെ വിളിക്കുക','Moving':'ചലിക്കുന്നു','Moving now':'ഇപ്പോൾ ചലിക്കുന്നു','Listen':'കേൾക്കുക','Pause':'നിർത്തുക','Resume':'തുടരുക','Stop':'നിരത്തുക','Profile':'പ്രൊഫൈൽ','Insights':'വിവരങ്ങൾ','Back to Finder':'തിരയലിലേക്ക് മടങ്ങുക','Profile active':'പ്രൊഫൈൽ സജീവം','Vendor dashboard':'വിൽപ്പനക്കാരൻ ഡാഷ്ബോർഡ്','Share your location':'നിങ്ങളുടെ സ്ഥലം പങ്കിടുക','Update location':'സ്ഥലം പുതുക്കുക','Community':'സമൂഹം','Founded by':'സ്ഥാപകർ','Gurugram, Haryana':'ഗുരുഗ്രാം, ഹരിയാണ'}
}
const pinIcon = (emoji, moving = false) => L.divIcon({
  className: 'custom-map-pin',
  html: `<div class="map-pin ${moving ? 'moving' : ''}"><span>${emoji}</span></div>`,
  iconSize: [48, 58],
  iconAnchor: [24, 58],
  popupAnchor: [0, -52],
})

function MapRecenter({ lat, lng }) {
  const map = useMap()
  useEffect(() => { if (lat && lng) map.setView([lat, lng], 15) }, [lat, lng, map])
  return null
}

function Logo({ compact = false }) {
  return (
    <div className={`logo ${compact ? 'compact' : ''}`}>
      <div className="logo-mark"><MapPin size={compact ? 18 : 24} fill="currentColor" /><ShoppingBag size={compact ? 10 : 13} /></div>
      {!compact && <div><strong>APNA</strong><span>VENDOR</span></div>}
    </div>
  )
}

function ListenButton({ text, compact = false }) {
  const [speaking, setSpeaking] = useState(false)
  const speak = () => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    if (speaking) { setSpeaking(false); return }
    const utterance = new SpeechSynthesisUtterance(text)
    const lang = document.documentElement.lang || 'en'
    utterance.lang = { en: 'en-IN', hi: 'hi-IN', pa: 'pa-IN', bn: 'bn-IN', mr: 'mr-IN', gu: 'gu-IN', ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN', ml: 'ml-IN' }[lang] || 'en-IN'
    utterance.onend = () => setSpeaking(false)
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }
  return <button type="button" className={`listen-btn ${compact ? 'compact' : ''}`} onClick={speak} aria-label="Listen"><Volume2 size={compact ? 16 : 18} />{!compact && (speaking ? 'Stop' : 'Listen')}</button>
}

function GlobalListen({ language, languageName }) {
  const [status, setStatus] = useState('idle')
  const [voices, setVoices] = useState([])
  const [voiceName, setVoiceName] = useState('')
  const [open, setOpen] = useState(false)
  const [speechError, setSpeechError] = useState('')
  const audioRef = useRef(null)

  const languageCodes = {
    en: 'en-IN', hi: 'hi-IN', pa: 'pa-IN', bn: 'bn-IN', mr: 'mr-IN',
    gu: 'gu-IN', ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN', ml: 'ml-IN',
  }

  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices())
    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices
  }, [])

  useEffect(() => {
    setStatus('idle')
  }, [language])

  const stop = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    setStatus('idle')
  }

  const playFallbackAudio = text => {
    const langCode = languageCodes[language].slice(0, 2)
    const phrase = text.slice(0, 200)
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(phrase)}&tl=${langCode}&client=tw-ob`
    if (audioRef.current) {
      audioRef.current.pause()
    }
    const audio = new Audio(url)
    audioRef.current = audio
    audio.onplaying = () => setStatus('speaking')
    audio.onended = () => setStatus('idle')
    audio.onerror = () => {
      setStatus('idle')
      setSpeechError('No voice is available on this device. Enable browser voice data or try Chrome/Edge.')
    }
    audio.play().catch(() => {
      setStatus('idle')
      setSpeechError('Tap Listen again. This browser blocked automatic audio playback.')
    })
  }

  const listen = () => {
    setSpeechError('')

    let text = collectReadableText(language)
    if (!text || text.length < 2) {
      text = uiTranslations[language]?.['Find the vendor you need,'] || 'Find the vendor you need'
    }

    if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = languageCodes[language] || 'en-IN'
      utterance.rate = 0.92
      utterance.pitch = 1
      utterance.volume = 1

      const availableVoices = voices.length
        ? voices
        : window.speechSynthesis.getVoices()
      const languagePrefix = languageCodes[language].slice(0, 2).toLowerCase()
      const selectedVoice = voiceName
        ? availableVoices.find(item => item.name === voiceName)
        : availableVoices.find(item => item.lang?.toLowerCase().startsWith(languagePrefix))
          || availableVoices.find(item => item.default)

      if (selectedVoice) utterance.voice = selectedVoice
      utterance.onstart = () => setStatus('speaking')
      utterance.onend = () => setStatus('idle')
      utterance.onerror = () => playFallbackAudio(text)
      window.speechSynthesis.speak(utterance)
      return
    }

    playFallbackAudio(text)
  }

  const pause = () => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause()
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.pause()
    }
    setStatus('paused')
  }

  const resume = () => {
    if (audioRef.current && audioRef.current.paused) {
      audioRef.current.play().catch(() => setSpeechError('Could not resume audio. Tap Listen again.'))
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.resume()
    }
    setStatus('speaking')
  }

  const matchingVoices = voices.filter(voice => voice.lang?.toLowerCase().startsWith(languageCodes[language].slice(0, 2).toLowerCase()))

  return (
    <div className={`global-listen ${open ? 'open' : ''}`}>
      {open && (
        <div className="listen-controls">
          <div className="listen-controls-heading"><Volume2 size={16} /><strong>Listen in {languageName}</strong><button type="button" onClick={() => setOpen(false)} aria-label="Close listen controls"><X size={14} /></button></div>
          {speechError && <p className="listen-error" role="status">{speechError}</p>}
          {matchingVoices.length > 0 && <select value={voiceName} onChange={e => setVoiceName(e.target.value)} aria-label="Voice"><option value="">Automatic voice</option>{matchingVoices.map(voice => <option key={voice.name} value={voice.name}>{voice.name}</option>)}</select>}
          <div className="listen-control-actions">
            <button type="button" className="listen-primary" onClick={listen}><Play size={16} /> Listen</button>
            {status === 'paused' ? <button type="button" onClick={resume}><Play size={16} /> Resume</button> : <button type="button" onClick={pause} disabled={status !== 'speaking'}><Pause size={16} /> Pause</button>}
            <button type="button" onClick={stop} disabled={status === 'idle'}><X size={16} /> Stop</button>
          </div>
        </div>
      )}
      <button type="button" className="global-listen-button" onClick={listen} aria-label="Listen"><Volume2 size={19} /><span>{status === 'speaking' ? 'Speaking' : status === 'paused' ? 'Paused' : 'Listen'}</span>{status !== 'idle' && <i />}</button>
    </div>
  )
}

function VendorCard({ vendor, onSelect, selected, onTrack, onContact, language }) {
  return (
    <article className={`vendor-card ${selected ? 'selected' : ''}`} onClick={() => onSelect(vendor)}>
      <div className="vendor-avatar">{vendor.icon}<span className={vendor.available ? 'online' : 'offline'} /></div>
      <div className="vendor-info">
        <div className="vendor-title"><h3>{translateText(vendor.name, language)}</h3>{vendor.moving && <span className="moving-pill">{uiTranslations[language]?.Moving || 'Moving'}</span>}</div>
        <p>{categoryTranslations[language]?.[vendor.category] || categories.find(c => c.id === vendor.category)?.name} · {vendor.distance}</p>
        <p className="vendor-location"><MapPin size={12} /> {translateText(vendor.address, language)}</p>
        <p className="vendor-contact"><Phone size={12} /> {vendor.phone}</p>
        <div className="vendor-meta"><span><Star size={13} fill="#f7ad32" color="#f7ad32" /> {vendor.rating}</span><span>({vendor.reviews} {translateText('reviews', language)})</span><strong>{vendor.price}</strong></div>
        <div className="vendor-card-actions">
          <button type="button" onClick={(e) => { e.stopPropagation(); onContact(vendor) }}><Phone size={12} /> {uiTranslations[language]?.Contact || 'Contact'}</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); onTrack(vendor) }}><LocateFixed size={12} /> {vendor.moving ? (uiTranslations[language]?.['Track location'] || 'Track location') : (uiTranslations[language]?.['View GPS demo'] || 'View GPS demo')}</button>
        </div>
      </div>
      <button className="card-arrow" aria-label={`View ${vendor.name}`}><ArrowRight size={18} /></button>
    </article>
  )
}

function AdminView({ setMode }) {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tab, setTab] = useState('profiles')
  const [profiles, setProfiles] = useState([])
  const [reviews, setReviews] = useState([])
  const [reports, setReports] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadData = async () => {
    if (!supabase) return
    setLoading(true)
    setError('')
    const [{ data: profileData, error: profileError }, { data: reviewData, error: reviewError }, { data: reportData, error: reportError }] = await Promise.all([
      supabase.from('vendor_profiles').select('*').order('demo_key'),
      supabase.from('reviews').select('*').order('created_at', { ascending: false }),
      supabase.from('reports').select('*').order('created_at', { ascending: false }),
    ])
    if (profileError || reviewError || reportError) {
      setError(profileError?.message || reviewError?.message || reportError?.message || 'Admin access denied.')
    } else {
      setProfiles(profileData || [])
      setReviews(reviewData || [])
      setReports(reportData || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (data.session) loadData()
    })
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (nextSession) loadData()
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const signIn = async event => {
    event.preventDefault()
    setError('')
    setLoading(true)
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) setError(signInError.message)
    setLoading(false)
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setSession(null)
  }

  const setBlocked = async (profile, blocked) => {
    const reason = blocked ? window.prompt('Reason for blocking this profile:') : null
    if (blocked && (!reason || !reason.trim())) return
    setLoading(true)
    const { error: blockError } = await supabase.rpc('block_vendor_profile', {
      p_demo_key: profile.demo_key,
      p_blocked: blocked,
      p_reason: reason,
    })
    if (blockError) setError(blockError.message)
    else await loadData()
    setLoading(false)
  }

  const deleteProfile = async profile => {
    if (!window.confirm(`Permanently delete "${profile.name}"? This cannot be undone.`)) return
    setLoading(true)
    const { error: deleteError } = await supabase.rpc('delete_vendor_profile', {
      p_demo_key: profile.demo_key,
    })
    if (deleteError) setError(deleteError.message)
    else await loadData()
    setLoading(false)
  }

  const updateReportStatus = async (report, status) => {
    setLoading(true)
    const { error: updateError } = await supabase.from('reports').update({ status }).eq('id', report.id)
    if (updateError) setError(updateError.message)
    else await loadData()
    setLoading(false)
  }

  if (!supabaseConfigured) {
    return (
      <main className="admin-page">
        <section className="admin-shell setup-card">
          <LockKeyhole size={38} />
          <h1>Secure Admin Setup Required</h1>
          <p>Configure <strong>VITE_SUPABASE_URL</strong> and <strong>VITE_SUPABASE_ANON_KEY</strong>, then apply the included Supabase migration.</p>
          <button onClick={() => setMode('customer')}>Back to vendor finder</button>
        </section>
      </main>
    )
  }

  if (!session) {
    return (
      <main className="admin-page">
        <section className="admin-login">
          <div className="admin-login-mark"><ShieldCheck size={34} /></div>
          <span className="admin-eyebrow">Protected administration</span>
          <h1>Admin sign in</h1>
          <p>Use the Supabase account that has been assigned the admin role.</p>
          {error && <div className="admin-error"><AlertTriangle size={16} /> {error}</div>}
          <form onSubmit={signIn}>
            <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
            <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
            <button type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Secure sign in'} <ArrowRight size={17} /></button>
          </form>
          <button className="admin-back" onClick={() => setMode('customer')}>Back to vendor finder</button>
        </section>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <section className="admin-shell">
        <header className="admin-header">
          <div><span className="admin-eyebrow"><ShieldCheck size={14} /> Supabase protected</span><h1>Vendor administration</h1></div>
          <button onClick={signOut}><LogOut size={16} /> Sign out</button>
        </header>
        {error && <div className="admin-error"><AlertTriangle size={16} /> {error}</div>}
        <nav className="admin-tabs">
          <button className={tab === 'profiles' ? 'active' : ''} onClick={() => setTab('profiles')}>Profiles <strong>{profiles.length}</strong></button>
          <button className={tab === 'reviews' ? 'active' : ''} onClick={() => setTab('reviews')}>Reviews <strong>{reviews.length}</strong></button>
          <button className={tab === 'reports' ? 'active' : ''} onClick={() => setTab('reports')}>Reports <strong>{reports.filter(r => r.status === 'open').length}</strong></button>
        </nav>
        {loading && <div className="admin-loading">Loading secure data...</div>}
        {tab === 'profiles' && <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Profile</th><th>Contact</th><th>Status</th><th>Action</th></tr></thead><tbody>{profiles.map(profile => <tr key={profile.id}><td><strong>{profile.icon} {profile.name}</strong><small>{profile.owner_name} · {profile.category}</small></td><td>{profile.phone}<small>{profile.email}</small></td><td><span className={profile.blocked_at ? 'admin-status blocked' : 'admin-status active'}>{profile.blocked_at ? 'Blocked' : 'Active'}</span>{profile.blocked_reason && <small>{profile.blocked_reason}</small>}</td><td><div className="admin-profile-actions"><button className={profile.blocked_at ? 'admin-action unblock' : 'admin-action'} onClick={() => setBlocked(profile, !profile.blocked_at)}>{profile.blocked_at ? 'Unblock' : 'Block profile'}</button><button className="admin-action delete" onClick={() => deleteProfile(profile)}>Delete profile</button></div></td></tr>)}</tbody></table></div>}
        {tab === 'reviews' && <div className="admin-list">{reviews.length ? reviews.map(review => <article key={review.id}><div><strong>{review.author_name}</strong><span>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div><p>{review.comment}</p><small>Demo key {review.demo_key} · {new Date(review.created_at).toLocaleString()}</small></article>) : <p className="admin-empty">No reviews submitted yet.</p>}</div>}
        {tab === 'reports' && <div className="admin-list">{reports.length ? reports.map(report => <article key={report.id}><div><strong>Profile report · Demo key {report.demo_key}</strong><select value={report.status} onChange={e => updateReportStatus(report, e.target.value)}><option value="open">Open</option><option value="reviewed">Reviewed</option><option value="resolved">Resolved</option></select></div><p>{report.reason}</p><small>{new Date(report.created_at).toLocaleString()}</small></article>) : <p className="admin-empty">No reports submitted yet.</p>}</div>}
      </section>
    </main>
  )
}

function VendorMap({ vendors, selected, setSelected, customerLocation, language }) {
  return (
    <MapContainer center={[28.4595, 77.0266]} zoom={14} className="leaflet-map" scrollWheelZoom>
      <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {customerLocation && <MapRecenter lat={customerLocation.lat} lng={customerLocation.lng} />}
      {customerLocation && <Marker position={[customerLocation.lat, customerLocation.lng]} icon={L.divIcon({ className: 'user-marker-wrap', html: '<div class="user-marker"></div>', iconSize: [22, 22] })}><Popup>{translateText('Your location', language)}</Popup></Marker>}
      {vendors.map(vendor => (
        <Marker key={vendor.id} position={[vendor.lat, vendor.lng]} icon={pinIcon(vendor.icon, vendor.moving)} eventHandlers={{ click: () => setSelected(vendor) }}>
          <Popup>
            <div className="map-popup"><strong>{vendor.icon} {translateText(vendor.name, language)}</strong><span>{categoryTranslations[language]?.[vendor.category] || vendor.category} · {vendor.distance}</span><b>{vendor.available ? (uiTranslations[language]?.['Available now'] || 'Available now') : (uiTranslations[language]?.['Closed now'] || 'Closed now')}</b></div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

function CustomerView({ t, setMode, onRegister, language }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [selected, setSelected] = useState(sampleVendors[0])
  const [customerLocation, setCustomerLocation] = useState(null)
  const [locating, setLocating] = useState(false)
  const [reviewText, setReviewText] = useState('')
  const [rating, setRating] = useState(5)
  const [communityMessage, setCommunityMessage] = useState('')

  const vendors = useMemo(() => sampleVendors.filter(v => {
    const matchesCategory = category === 'all' || v.category === category
    const matchesAvailable = !availableOnly || v.available
    const matchesSearch = !search || `${v.name} ${v.owner} ${v.address} ${v.category}`.toLowerCase().includes(search.toLowerCase())
    return matchesCategory && matchesAvailable && matchesSearch
  }), [search, category, availableOnly])

  const locate = () => {
    setLocating(true)
    if (!navigator.geolocation) { setLocating(false); return }
    navigator.geolocation.getCurrentPosition(
      pos => { setCustomerLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false) },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const trackVendor = vendor => {
    setSelected(vendor)
    document.querySelector('.map-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const contactVendor = vendor => {
    setSelected(vendor)
    if (vendor.phone) window.location.href = `tel:${vendor.phone}`
  }

  const submitReview = async () => {
    if (reviewText.trim().length < 3) {
      setCommunityMessage('Please write at least 3 characters.')
      return
    }
    if (supabase) {
      const { error } = await supabase.from('reviews').insert({
        demo_key: selected?.id || null,
        rating,
        comment: reviewText.trim(),
        author_name: 'Community member',
      })
      setCommunityMessage(error ? `Review could not be submitted: ${error.message}` : 'Thank you. Your review was submitted.')
    } else {
      setCommunityMessage('Demo mode: connect Supabase to submit reviews securely.')
    }
    setReviewText('')
  }

  const submitReport = async () => {
    if (!selected) return
    const reason = window.prompt('Why should this vendor profile be reviewed?')
    if (!reason || reason.trim().length < 3) return
    if (supabase) {
      const { error } = await supabase.from('reports').insert({ demo_key: selected.id, reason: reason.trim() })
      setCommunityMessage(error ? `Report could not be submitted: ${error.message}` : 'Report submitted. Administrators can review it.')
    } else {
      setCommunityMessage('Demo mode: Supabase is required to submit reports.')
    }
  }

  return (
    <main className="customer-page">
      <section className="hero-search">
        <div>
          <span className="eyebrow"><LocateFixed size={14} /> {uiTranslations[language]?.['Gurugram, Haryana'] || 'Gurugram, Haryana'}</span>
          <h1>{uiTranslations[language]?.['Find the vendor you need,'] || 'Find the vendor you need,'} <em>{uiTranslations[language]?.['right nearby'] || 'right nearby'}</em></h1>
          <p>{uiTranslations[language]?.['Fresh food, local services and trusted neighbourhood sellers—one map away.'] || 'Fresh food, local services and trusted neighbourhood sellers—one map away.'}</p>
        </div>
        <div className="search-panel">
          <div className="search-box"><Search size={20} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t.search} /><button onClick={locate} className={locating ? 'loading' : ''}><LocateFixed size={18} />{locating ? (uiTranslations[language]?.['Locating...'] || 'Locating...') : (uiTranslations[language]?.['Near me'] || 'Near me')}</button></div>
          <div className="quick-filters"><button className={availableOnly ? 'active' : ''} onClick={() => setAvailableOnly(!availableOnly)}><span className="live-dot" /> {uiTranslations[language]?.['Available now'] || 'Available now'}</button><button onClick={() => setCategory('all')}>{uiTranslations[language]?.['All vendors'] || 'All vendors'}</button><button onClick={() => setMode('vendor')}>{uiTranslations[language]?.['Sell on Apna Vendor'] || 'Sell on Apna Vendor'}</button></div>
        </div>
      </section>

      <section className="category-section">
        <div className="section-heading"><div><span>{uiTranslations[language]?.Discover || 'Discover'}</span><h2>{t.categories}</h2></div><button onClick={() => setCategory('all')}>{uiTranslations[language]?.['View all'] || 'View all'} <ArrowRight size={16} /></button></div>
        <div className="category-row">
          {categories.map(cat => (
            <button key={cat.id} className={`category-card ${category === cat.id ? 'active' : ''}`} onClick={() => setCategory(category === cat.id ? 'all' : cat.id)} style={{ '--cat-bg': cat.color }}>
              <span aria-hidden="true">{cat.icon}</span><strong>{categoryTranslations[language]?.[cat.id] || cat.name}</strong>
            </button>
          ))}
        </div>
      </section>

      <section className="discovery-grid">
        <div className="vendor-list-panel">
          <div className="list-heading"><div><span>{t.available}</span><h2>{vendors.length} {uiTranslations[language]?.['vendors nearby'] || 'vendors nearby'}</h2></div><select onChange={e => e.target.value === 'rating' && setAvailableOnly(false)}><option>{uiTranslations[language]?.['Nearest first'] || 'Nearest first'}</option><option value="rating">{uiTranslations[language]?.['Highest rated'] || 'Highest rated'}</option></select></div>
          <div className="vendor-list">{vendors.map(v => <VendorCard key={v.id} vendor={v} selected={selected?.id === v.id} onSelect={setSelected} onTrack={trackVendor} onContact={contactVendor} language={language} />)}</div>
        </div>
        <div className="map-panel">
          <div className="demo-label"><span /> Demonstration map · Gurugram</div>
          <VendorMap vendors={vendors} selected={selected} setSelected={setSelected} customerLocation={customerLocation} language={language} />
          {selected && (
            <aside className="selected-vendor">
              <button className="close-selected" onClick={() => setSelected(null)}><X size={16} /></button>
              <div className="selected-top"><div className="selected-avatar">{selected.icon}</div><div><span>{categoryTranslations[language]?.[selected.category] || categories.find(c => c.id === selected.category)?.name}</span><h3>{translateText(selected.name, language)}</h3><p><Star size={14} fill="#f7ad32" color="#f7ad32" /> {selected.rating} · {selected.reviews} {translateText('reviews', language)}</p></div></div>
              <div className="selected-location"><MapPin size={14} /><div><strong>{uiTranslations[language]?.Location || 'Location'}</strong><span>{translateText(selected.address, language)}, {translateText('Gurugram', language)}</span></div></div>
              <div className="selected-contact"><Phone size={14} /><div><strong>{uiTranslations[language]?.Contact || 'Contact'}</strong><a href={`tel:${selected.phone?.replace(/[^\d+]/g, '')}`}>{selected.phone}</a>{selected.email && <a href={`mailto:${selected.email}`}>{selected.email}</a>}</div></div>
              <div className="status-line"><span className={selected.available ? 'open' : 'closed'}>{selected.available ? (uiTranslations[language]?.['Available now'] || 'Available now') : 'Closed now'}</span><span><Clock3 size={14} /> {selected.time}</span></div>
              <ListenButton text={`${selected.name}. ${selected.category}. Approximate prices ${selected.price}. ${selected.available ? 'Available now' : 'Currently closed'}. Located at ${selected.address}.`} />
              <div className="selected-actions">
                <button className="call-btn" disabled={!selected.phone} onClick={() => selected.phone && (window.location.href = `tel:${selected.phone}`)}><Phone size={18} /> {selected.phone ? (uiTranslations[language]?.['Call Vendor'] || 'Call Vendor') : (uiTranslations[language]?.['Contact not added'] || 'Contact not added')}</button>
                <button className="gps-btn" onClick={() => document.querySelector('.leaflet-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}><Navigation2 size={17} /> {uiTranslations[language]?.['GPS demo'] || 'GPS demo'}</button>
                <button className="report-btn" type="button" onClick={submitReport} aria-label="Report profile"><AlertTriangle size={17} /></button>
              </div>
              <small className="demo-phone">Demo contact details — verify before real-world use</small>
            </aside>
          )}
        </div>
      </section>

      <section className="track-section">
        <div className="track-copy"><span className="track-badge"><Navigation2 size={14} /> {uiTranslations[language]?.['Live demo'] || 'Live demo'}</span><h2>{t.track} <em>— {uiTranslations[language]?.['Find Your Moving Vendor'] || 'Find Your Moving Vendor'}</em></h2><p>{uiTranslations[language]?.['See the latest reported location of moving vendors. Manual updates are clearly marked and never use fake live GPS.'] || 'See the latest reported location of moving vendors. Manual updates are clearly marked and never use fake live GPS.'}</p></div>
        <div className="track-card"><div className="track-illustration"><div className="path-dots" /><div className="cart-icon">🛒</div></div><div><span className="moving-label"><span /> {uiTranslations[language]?.['Moving now'] || 'Moving now'}</span><h3>{translateText('Meena Phalwala', language)}</h3><p><MapPin size={14} /> {translateText('Old Railway Road', language)} · 3 min ago</p><button onClick={() => setSelected(sampleVendors[1])}>{uiTranslations[language]?.['View on map'] || 'View on map'} <ArrowRight size={16} /></button></div></div>
      </section>

      <section className="reviews-section">
        <div><span className="eyebrow">{uiTranslations[language]?.Community || 'Community'}</span><h2>{uiTranslations[language]?.['Trusted by your neighbourhood'] || 'Trusted by your neighbourhood'}</h2></div>
        <div className="review-composer"><div className="stars">{[1,2,3,4,5].map(n => <button key={n} onClick={() => setRating(n)}><Star size={22} fill={n <= rating ? '#f7ad32' : 'none'} color={n <= rating ? '#f7ad32' : '#b7b7b7'} /></button>)}</div><input value={reviewText} onChange={e => setReviewText(e.target.value)} placeholder={uiTranslations[language]?.['Share your experience...'] || 'Share your experience...'} /><button onClick={submitReview}><ArrowRight size={18} /></button></div>
        {communityMessage && <small className="community-message" role="status">{communityMessage}</small>}
      </section>
      <footer className="founders-footer">
        <div><Logo compact /><p>{translateText('Har Gali Ka Vendor, Ab Har Kisi Ki Pehchaan!', language)}</p></div>
        <div className="founders"><span>{uiTranslations[language]?.['Founded by'] || 'Founded by'}</span><strong>Ashu Chahal</strong><i>&amp;</i><strong>Shrishti Sharma</strong></div>
        <span className="launch-city">{translateText('Gurugram, Haryana', language)} · {uiTranslations[language]?.['Initial Launch City'] || 'Initial Launch City'}</span>
      </footer>
    </main>
  )
}

function VendorView({ t, setMode, vendors, setVendors, language }) {
  const stored = (() => { try { return JSON.parse(localStorage.getItem('apnaVendorProfile')) } catch { return null } })()
  const [registered, setRegistered] = useState(Boolean(stored))
  const [form, setForm] = useState(stored || { name: '', business: '', mobile: '', category: 'vegetables', description: '', location: '', hours: '', price: '', type: 'Fixed', photo: '' })
  const [tab, setTab] = useState('profile')
  const [available, setAvailable] = useState(true)

  const submit = e => {
    e.preventDefault()
    if (!form.name || !form.business || !form.mobile || !form.location) return
    localStorage.setItem('apnaVendorProfile', JSON.stringify(form))
    setRegistered(true)
  }
  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  if (!registered) return (
    <main className="register-page">
      <section className="register-hero"><div className="register-orb orb-a" /><div className="register-orb orb-b" /><div className="register-copy"><span className="eyebrow light">{uiTranslations[language]?.['Vendor onboarding'] || 'Vendor onboarding'}</span><h1>Apni dukaan ko <em>digital pehchaan</em> dein.</h1><p>{uiTranslations[language]?.['Join the neighbourhood network and help customers discover you easily.'] || 'Join the neighbourhood network and help customers discover you easily.'}</p><div className="benefits"><span><Check /> {uiTranslations[language]?.['Free digital profile'] || 'Free digital profile'}</span><span><Check /> {uiTranslations[language]?.['Direct customer calls'] || 'Direct customer calls'}</span><span><Check /> {uiTranslations[language]?.['Moving vendor tracking'] || 'Moving vendor tracking'}</span></div></div></section>
      <section className="registration-card"><div className="form-heading"><div><span>{uiTranslations[language]?.['Step 1 of 1'] || 'Step 1 of 1'}</span><h2>{uiTranslations[language]?.['Create your vendor profile'] || 'Create your vendor profile'}</h2></div><ListenButton text={uiTranslations[language]?.['Create your vendor profile'] || 'Create your vendor profile'} /></div>
        <form onSubmit={submit}>
          <div className="photo-upload" onClick={() => document.getElementById('photoInput')?.click()}>{form.photo ? <img src={form.photo} alt="Business" /> : <><Camera size={26} /><strong>Add business photo</strong><span>Optional · JPG or PNG</span></>}<input id="photoInput" type="file" accept="image/*" onChange={e => { const file = e.target.files[0]; if (file) { const reader = new FileReader(); reader.onload = () => update('photo', reader.result); reader.readAsDataURL(file) } }} /></div>
          <div className="form-grid">
            <label>{uiTranslations[language]?.['Full name*'] || 'Full name*'}<input required value={form.name} onChange={e => update('name', e.target.value)} placeholder={uiTranslations[language]?.['Your full name'] || 'Your full name'} /></label>
            <label>{uiTranslations[language]?.['Business name*'] || 'Business name*'}<input required value={form.business} onChange={e => update('business', e.target.value)} placeholder={uiTranslations[language]?.['e.g. Sharma Fresh Sabzi'] || 'e.g. Sharma Fresh Sabzi'} /></label>
            <label>{uiTranslations[language]?.['Mobile number*'] || 'Mobile number*'}<input required pattern="[0-9]{10}" value={form.mobile} onChange={e => update('mobile', e.target.value)} placeholder={uiTranslations[language]?.['10-digit mobile number'] || '10-digit mobile number'} /></label>
            <label>{uiTranslations[language]?.['Business category'] || 'Business category'}<select value={form.category} onChange={e => update('category', e.target.value)}>{categories.map(c => <option key={c.id} value={c.id}>{c.icon} {categoryTranslations[language]?.[c.id] || c.name}</option>)}</select></label>
            <label className="wide">{uiTranslations[language]?.['Business description'] || 'Business description'}<textarea value={form.description} onChange={e => update('description', e.target.value)} placeholder={uiTranslations[language]?.['Tell customers what you sell or what service you offer'] || 'Tell customers what you sell or what service you offer'} /></label>
            <label>{uiTranslations[language]?.['Current location*'] || 'Current location*'}<input required value={form.location} onChange={e => update('location', e.target.value)} placeholder={uiTranslations[language]?.['Area, sector or street'] || 'Area, sector or street'} /></label>
            <label>{uiTranslations[language]?.['Operating hours'] || 'Operating hours'}<input value={form.hours} onChange={e => update('hours', e.target.value)} placeholder={uiTranslations[language]?.['e.g. 6 AM – 10 PM'] || 'e.g. 6 AM – 10 PM'} /></label>
            <label>{uiTranslations[language]?.['Approximate price range'] || 'Approximate price range'}<input value={form.price} onChange={e => update('price', e.target.value)} placeholder={uiTranslations[language]?.['e.g. ₹20–₹100'] || 'e.g. ₹20–₹100'} /></label>
            <label>{uiTranslations[language]?.['Vendor type'] || 'Vendor type'}<select value={form.type} onChange={e => update('type', e.target.value)}><option>{uiTranslations[language]?.Fixed || 'Fixed'}</option><option>{uiTranslations[language]?.Moving || 'Moving'}</option></select></label>
          </div>
          <button className="register-submit" type="submit">{uiTranslations[language]?.['Create Digital Profile'] || 'Create Digital Profile'} <ArrowRight size={18} /></button>
        </form>
      </section>
    </main>
  )

  return (
    <main className="vendor-dashboard">
      <aside className="dashboard-sidebar"><Logo compact /><nav><button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}><Store />Profile</button><button className={tab === 'location' ? 'active' : ''} onClick={() => setTab('location')}><MapPin />Location</button><button className={tab === 'stats' ? 'active' : ''} onClick={() => setTab('stats')}><BarChart3 />Insights</button></nav><button className="back-finder" onClick={() => setMode('customer')}><Search /> Back to Finder</button></aside>
      <section className="dashboard-main"><header className="dashboard-header"><div><span>Vendor dashboard</span><h1>Namaste, {form.name?.split(' ')[0] || 'Vendor'}! 👋</h1></div><div className="dashboard-actions"><button className="notification"><Bell size={20} /><span /></button><button className="dashboard-avatar">{form.name?.[0] || 'V'}</button></div></header>
        {tab === 'profile' && <>
          <section className="profile-banner"><div className="profile-photo">{form.photo ? <img src={form.photo} alt="" /> : <span>{categories.find(c => c.id === form.category)?.icon}</span>}</div><div><span className="verified"><Check size={12} /> Profile active</span><h2>{form.business}</h2><p>{categories.find(c => c.id === form.category)?.name} · {form.location}</p></div><button onClick={() => setRegistered(false)}><Edit3 size={16} /> Edit profile</button></section>
          <div className="dashboard-grid"><section className="dashboard-card availability-card"><div className="card-title"><div><span>Availability</span><h3>Today’s status</h3></div><button className={`toggle ${available ? 'on' : ''}`} onClick={() => setAvailable(!available)}><span /></button></div><div className="availability-body"><span className={available ? 'status-open' : 'status-closed'}><span />{available ? 'Available now' : 'Unavailable'}</span><p>Updated just now</p><label>Operating hours<input value={form.hours || '6:00 AM – 10:00 PM'} onChange={e => update('hours', e.target.value)} /></label></div></section>
          <section className="dashboard-card price-card"><div className="card-title"><div><span>Pricing</span><h3>Approximate range</h3></div><button><Edit3 size={16} /></button></div><div className="price-value">{form.price || '₹20–₹100'}<small>Vendor-provided estimate</small></div></section>
          <section className="dashboard-card rating-card"><div className="card-title"><div><span>Customers</span><h3>Your rating</h3></div></div><div className="rating-value"><strong>4.8</strong><div><span>★★★★★</span><small>Based on 124 reviews</small></div></div></section></div>
        </>}
        {tab === 'location' && <section className="dashboard-card location-card"><div className="card-title"><div><span>{form.type} vendor</span><h3>Share your location</h3></div></div><div className="location-demo"><MapPin size={40} /><h3>{form.location || 'Gurugram'}</h3><p>Location sharing requires your permission.</p><button onClick={() => { if (navigator.geolocation) navigator.geolocation.getCurrentPosition(() => alert('Location permission received. This demo does not upload a real location.')) }}><LocateFixed size={17} /> Update location</button></div></section>}
        {tab === 'stats' && <section className="dashboard-card stats-card"><div className="card-title"><div><span>This month</span><h3>Customer interest</h3></div></div><div className="stats-bars">{[48,72,55,88,64,92,76].map((h,i)=><div key={i}><span style={{height:`${h}%`}} /><small>{['M','T','W','T','F','S','S'][i]}</small></div>)}</div></section>}
      </section>
    </main>
  )
}

export default function App() {
  const [mode, setMode] = useState(() => window.location.hash === '#admin' ? 'admin' : 'customer')
  const [language, setLanguage] = useState(() => localStorage.getItem('apnaLanguage') || 'en')
  const [languageOpen, setLanguageOpen] = useState(false)
  const t = translations[language]
  useEffect(() => { localStorage.setItem('apnaLanguage', language); document.documentElement.lang = language }, [language])
  useEffect(() => {
    const syncMode = () => setMode(window.location.hash === '#admin' ? 'admin' : 'customer')
    window.addEventListener('hashchange', syncMode)
    return () => window.removeEventListener('hashchange', syncMode)
  }, [])

  const changeMode = nextMode => {
    window.location.hash = nextMode === 'admin' ? 'admin' : ''
    setMode(nextMode)
  }

  const languageNames = { en:'English', hi:'हिन्दी', pa:'ਪੰਜਾਬੀ', bn:'বাংলা', mr:'मराठी', gu:'ગુજરાતી', ta:'தமிழ்', te:'తెలుగు', kn:'ಕನ್ನಡ', ml:'മലയാളം' }

  return (
    <div className="app">
      <header className="topbar">
        <Logo />
        {mode !== 'admin' && <nav className="main-nav"><button className={mode === 'customer' ? 'active' : ''} onClick={() => changeMode('customer')}><Search size={16} />{t.customer}</button><button className={mode === 'vendor' ? 'active' : ''} onClick={() => changeMode('vendor')}><Store size={16} />{t.vendor}</button><button onClick={() => changeMode('admin')}><ShieldCheck size={16} />Admin</button></nav>}
        <div className="top-actions"><div className="language-picker"><button onClick={() => setLanguageOpen(!languageOpen)}><Languages size={18} /><span>{languageNames[language]}</span><ChevronDown size={14} /></button>{languageOpen && <div className="language-menu">{Object.entries(languageNames).map(([code,name]) => <button key={code} onClick={() => { setLanguage(code); setLanguageOpen(false) }} className={language === code ? 'active' : ''}>{name}{language === code && <Check size={14} />}</button>)}</div>}</div><GlobalListen language={language} languageName={languageNames[language]} /><button className="profile-button" onClick={() => changeMode(mode === 'customer' ? 'vendor' : 'customer')}><UserRound size={18} /></button></div>
      </header>
      {mode === 'customer' ? <CustomerView t={t} setMode={changeMode} language={language} /> : mode === 'vendor' ? <VendorView t={t} setMode={changeMode} language={language} /> : <AdminView setMode={changeMode} />}
    </div>
  )
}
