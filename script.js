const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
const headerActions = document.querySelector(".header-actions");
const siteHeader = document.querySelector(".site-header");
const bookingOverlay = document.querySelector("#bookingOverlay");
const closeBookingOverlay = document.querySelector("#closeBookingOverlay");
let tours = [];
let guides = [];
const ADMIN_WHATSAPP = "919970386586";
const TIME_SLOTS = [
  "08:00-10:00",
  "10:00-12:00",
  "12:00-14:00",
  "14:00-16:00",
  "16:00-18:00",
];
const DEFAULT_GUIDES = [
  {
    id: "sahdev-ravate",
    name: "Sahdev Ravate",
    specialization: "Certified Local Guide",
  },
  {
    id: "rahul-patil",
    name: "Rahul Patil",
    specialization: "Archaeology & Heritage Guide",
  },
];
const DEFAULT_TOURS = [
  {
    id: "heritage",
    name: "Ellora Caves Heritage Tour",
    duration: "3 - 4 Hours",
    people_range: "1 - 10 People",
    price: 1499,
    badge: "Most Popular",
    rating: "4.9 (320)",
  },
  {
    id: "aurangabad",
    name: "Ellora + Aurangabad City Tour",
    duration: "6 - 8 Hours",
    people_range: "1 - 10 People",
    price: 2299,
    badge: "Best Value",
    rating: "4.8 (180)",
  },
  {
    id: "sunrise",
    name: "Ellora Caves Sunrise Tour",
    duration: "2 - 3 Hours",
    people_range: "1 - 8 People",
    price: 1199,
    badge: "Cultural",
    rating: "4.9 (95)",
  },
  {
    id: "family",
    name: "Ellora Caves Family Tour",
    duration: "4 - 5 Hours",
    people_range: "2 - 12 People",
    price: 1799,
    badge: "Family Pick",
    rating: "4.9 (240)",
  },
];
const LANGUAGE_LABELS = {
  en: "English",
  hi: "Hindi",
  mr: "Marathi",
  fr: "French",
  es: "Spanish",
  de: "German",
  it: "Italian",
  pt: "Portuguese",
  ar: "Arabic",
  ja: "Japanese",
  ko: "Korean",
  "zh-CN": "Chinese",
  ru: "Russian",
  bn: "Bengali",
  ta: "Tamil",
  te: "Telugu",
};
const LANGUAGE_KEY = "ellora_language";
let currentLanguage = localStorage.getItem(LANGUAGE_KEY) || "en";
const I18N = {
  en: {
    "nav.home": "Home",
    "nav.tours": "Tours",
    "nav.about": "About Us",
    "nav.reviews": "Reviews",
    "nav.contact": "Contact Us",
    "nav.admin": "Admin",
    "common.bookNow": "Book Now",
    "common.chatWhatsapp": "Chat on WhatsApp",
    "common.sendMessage": "Send Message",
    "common.selectGuide": "Select Guide",
    "common.selectDate": "Select Date",
    "common.selectTimeSlot": "Select Time Slot",
    "common.selectTour": "Select Tour",
    "common.people": "Number of People",
    "common.noSlots": "No slots available",
    "common.booked": "Booked",
    "hero.title": "Explore Ellora Caves With Your Local Guide",
    "hero.copy": "Book a trusted local guide and experience the history of Maharashtra like never before.",
    "trust.guides": "Verified Guides",
    "trust.price": "Best Price",
    "trust.support": "24/7 Support",
    "trust.instant": "Instant Booking",
    "booking.title": "Easy Booking System",
    "booking.copy": "Select date, time slot, tour, and send request on WhatsApp.",
    "booking.name": "Full Name",
    "booking.namePlaceholder": "Full name",
    "booking.phone": "Phone",
    "booking.phonePlaceholder": "Phone number",
    "booking.saved": "Booking saved. Opening WhatsApp with your booking details...",
    "booking.creating": "Creating your booking request...",
    "booking.selectDateError": "Please select date.",
    "booking.selectGuideError": "Please select guide.",
    "booking.selectSlotError": "Please select time slot.",
    "booking.pastError": "Past dates cannot be booked.",
    "booking.tuesdayError": "Tuesday bookings are closed. Please select another day.",
    "booking.happy": "Happy Travelers",
    "popup.title": "Connect With Your Guides",
    "popup.sahdevRole": "Certified Local Guide",
    "popup.avinashRole": "Heritage Tour Specialist",
    "tours.title": "Popular Tours",
    "about.eyebrow": "About Us",
    "about.title": "Discover Ellora Through The Eyes Of Local Experts",
    "about.copy1": "We provide authentic guided tours of the magnificent Ellora Caves with trusted local experts who bring history, culture, and hidden stories to life.",
    "about.copy2": "Our goal is simple - create memorable travel experiences with honest guidance, personal attention, and deep local knowledge.",
    "about.quote": "Every journey should feel personal, memorable, and deeply connected to history.",
    "about.guides": "Meet Your Guides",
    "guide.sahdev.bio": "Passionate about sharing the hidden history, culture, heritage, and stories of Ellora Caves.",
    "guide.avinash.bio": "Helping curious travelers worldwide explore Ellora with authentic local experiences.",
    "why.title": "Why Choose Us?",
    "why.expert": "Expert Local Guide",
    "why.expertCopy": "Knowledgeable and friendly personal guidance.",
    "why.handpicked": "Handpicked Experiences",
    "why.handpickedCopy": "Curated tours for an unforgettable journey.",
    "why.secure": "Secure Booking",
    "why.secureCopy": "Online booking with WhatsApp confirmation.",
    "why.price": "Best Price Guarantee",
    "why.priceCopy": "Transparent pricing for every package.",
    "why.support": "24/7 Support",
    "why.supportCopy": "We are here to help you anytime.",
    "reviews.title": "What Our Travelers Say",
    "reviews.add": "Add Your Review",
    "reviews.namePlaceholder": "Your name",
    "reviews.messagePlaceholder": "Write your review",
    "reviews.submit": "Submit Review",
    "reviews.saving": "Saving review...",
    "reviews.saved": "Review added successfully.",
    "reviews.emptyTitle": "No reviews yet",
    "reviews.emptyMeta": "Add your review",
    "reviews.emptyCopy": "Be the first traveler to share an experience.",
    "newsletter.title": "Newsletter",
    "newsletter.copy": "Subscribe to get special offers and travel tips.",
    "newsletter.placeholder": "Enter your email",
    "newsletter.button": "Subscribe",
    "newsletter.saving": "Subscribing...",
    "newsletter.saved": "Subscribed successfully.",
    "footer.copy": "Your trusted partner for exploring the majestic Ellora Caves with an expert local guide.",
    "footer.quick": "Quick Links",
    "footer.topTours": "Top Tours",
    "footer.contact": "Contact Us",
    "footer.location": "Ellora, Aurangabad, Maharashtra, India",
    "footer.rights": "Copyright 2026 Ellora Caves Tours. All rights reserved.",
    "language.choose": "Choose Language",
    "language.translate": "Translate this website",
    "language.all": "All world languages",
  },
  hi: {
    "nav.home": "होम",
    "nav.tours": "टूर",
    "nav.about": "हमारे बारे में",
    "nav.reviews": "रिव्यू",
    "nav.contact": "संपर्क करें",
    "nav.admin": "एडमिन",
    "common.bookNow": "बुक करें",
    "common.chatWhatsapp": "WhatsApp पर चैट करें",
    "common.sendMessage": "मैसेज भेजें",
    "common.selectGuide": "गाइड चुनें",
    "common.selectDate": "तारीख चुनें",
    "common.selectTimeSlot": "समय स्लॉट चुनें",
    "common.selectTour": "टूर चुनें",
    "common.people": "लोगों की संख्या",
    "common.noSlots": "कोई स्लॉट उपलब्ध नहीं",
    "common.booked": "बुक हो चुका है",
    "hero.title": "अपने स्थानीय गाइड के साथ एलोरा गुफाएं देखें",
    "hero.copy": "विश्वसनीय स्थानीय गाइड बुक करें और महाराष्ट्र के इतिहास को नए तरीके से अनुभव करें।",
    "trust.guides": "वेरिफाइड गाइड",
    "trust.price": "सर्वश्रेष्ठ कीमत",
    "trust.support": "24/7 सहायता",
    "trust.instant": "तुरंत बुकिंग",
    "booking.title": "आसान बुकिंग सिस्टम",
    "booking.copy": "तारीख, समय स्लॉट और टूर चुनें, फिर WhatsApp पर अनुरोध भेजें।",
    "booking.name": "पूरा नाम",
    "booking.namePlaceholder": "पूरा नाम",
    "booking.phone": "फोन",
    "booking.phonePlaceholder": "फोन नंबर",
    "booking.saved": "बुकिंग सेव हो गई। आपकी जानकारी के साथ WhatsApp खुल रहा है...",
    "booking.creating": "आपकी बुकिंग रिक्वेस्ट बन रही है...",
    "booking.selectDateError": "कृपया तारीख चुनें।",
    "booking.selectGuideError": "कृपया गाइड चुनें।",
    "booking.selectSlotError": "कृपया समय स्लॉट चुनें।",
    "booking.pastError": "पुरानी तारीख बुक नहीं की जा सकती।",
    "booking.tuesdayError": "मंगलवार को बुकिंग बंद रहती है। कृपया दूसरी तारीख चुनें।",
    "booking.happy": "खुश यात्री",
    "popup.title": "अपने गाइड से जुड़ें",
    "popup.sahdevRole": "सर्टिफाइड लोकल गाइड",
    "popup.avinashRole": "हेरिटेज टूर स्पेशलिस्ट",
    "tours.title": "लोकप्रिय टूर",
    "about.eyebrow": "हमारे बारे में",
    "about.title": "स्थानीय विशेषज्ञों की नजर से एलोरा को जानें",
    "about.copy1": "हम विश्वसनीय स्थानीय विशेषज्ञों के साथ एलोरा गुफाओं के असली गाइडेड टूर देते हैं, जो इतिहास, संस्कृति और छुपी कहानियों को जीवंत बनाते हैं।",
    "about.copy2": "हमारा लक्ष्य सरल है - ईमानदार मार्गदर्शन, व्यक्तिगत ध्यान और गहरी स्थानीय जानकारी के साथ यादगार यात्रा अनुभव देना।",
    "about.quote": "हर यात्रा व्यक्तिगत, यादगार और इतिहास से गहराई से जुड़ी होनी चाहिए।",
    "about.guides": "अपने गाइड से मिलें",
    "guide.sahdev.bio": "एलोरा गुफाओं का छुपा इतिहास, संस्कृति, विरासत और कहानियां साझा करने का जुनून।",
    "guide.avinash.bio": "जिज्ञासु यात्रियों को असली स्थानीय अनुभवों के साथ एलोरा दिखाने में मदद करते हैं।",
    "why.title": "हमें क्यों चुनें?",
    "why.expert": "विशेषज्ञ स्थानीय गाइड",
    "why.expertCopy": "जानकार और दोस्ताना व्यक्तिगत मार्गदर्शन।",
    "why.handpicked": "चुने हुए अनुभव",
    "why.handpickedCopy": "यादगार यात्रा के लिए खास टूर।",
    "why.secure": "सुरक्षित बुकिंग",
    "why.secureCopy": "WhatsApp पुष्टि के साथ ऑनलाइन बुकिंग।",
    "why.price": "सर्वश्रेष्ठ कीमत गारंटी",
    "why.priceCopy": "हर पैकेज की साफ और पारदर्शी कीमत।",
    "why.support": "24/7 ग्राहक सहायता",
    "why.supportCopy": "हम आपकी मदद के लिए हमेशा मौजूद हैं।",
    "reviews.title": "हमारे यात्रियों की राय",
    "reviews.add": "अपना रिव्यू जोड़ें",
    "reviews.namePlaceholder": "आपका नाम",
    "reviews.messagePlaceholder": "अपना रिव्यू लिखें",
    "reviews.submit": "रिव्यू सबमिट करें",
    "reviews.saving": "रिव्यू सेव हो रहा है...",
    "reviews.saved": "रिव्यू सफलतापूर्वक जुड़ गया।",
    "reviews.emptyTitle": "अभी कोई रिव्यू नहीं",
    "reviews.emptyMeta": "अपना रिव्यू जोड़ें",
    "reviews.emptyCopy": "अपना अनुभव साझा करने वाले पहले यात्री बनें।",
    "newsletter.title": "न्यूज़लेटर",
    "newsletter.copy": "ऑफर्स और यात्रा टिप्स पाने के लिए सब्सक्राइब करें।",
    "newsletter.placeholder": "अपना ईमेल दर्ज करें",
    "newsletter.button": "सब्सक्राइब",
    "newsletter.saving": "सब्सक्राइब हो रहा है...",
    "newsletter.saved": "सफलतापूर्वक सब्सक्राइब हुआ।",
    "footer.copy": "विशेषज्ञ स्थानीय गाइड के साथ एलोरा गुफाओं को देखने के लिए आपका विश्वसनीय साथी।",
    "footer.quick": "क्विक लिंक",
    "footer.topTours": "टॉप टूर",
    "footer.contact": "संपर्क करें",
    "footer.location": "एलोरा, औरंगाबाद, महाराष्ट्र, भारत",
    "footer.rights": "कॉपीराइट 2026 Ellora Caves Tours. सभी अधिकार सुरक्षित।",
  },
  mr: {
    "nav.home": "होम",
    "nav.tours": "टूर",
    "nav.about": "आमच्याबद्दल",
    "nav.reviews": "रिव्ह्यू",
    "nav.contact": "संपर्क",
    "nav.admin": "अॅडमिन",
    "common.bookNow": "बुक करा",
    "common.chatWhatsapp": "WhatsApp वर चॅट करा",
    "common.sendMessage": "मेसेज पाठवा",
    "common.selectGuide": "गाइड निवडा",
    "common.selectDate": "तारीख निवडा",
    "common.selectTimeSlot": "वेळ स्लॉट निवडा",
    "common.selectTour": "टूर निवडा",
    "common.people": "लोकांची संख्या",
    "common.noSlots": "स्लॉट उपलब्ध नाही",
    "common.booked": "बुक झाले",
    "hero.title": "तुमच्या स्थानिक गाइडसोबत एलोरा लेणी अनुभवा",
    "hero.copy": "विश्वासू स्थानिक गाइड बुक करा आणि महाराष्ट्राचा इतिहास नव्या पद्धतीने अनुभवा.",
    "trust.guides": "विश्वासू गाइड",
    "trust.price": "सर्वोत्तम किंमत",
    "trust.support": "24/7 सपोर्ट",
    "trust.instant": "झटपट बुकिंग",
    "booking.title": "सोपे बुकिंग सिस्टम",
    "booking.copy": "तारीख, वेळ स्लॉट आणि टूर निवडा, नंतर WhatsApp वर विनंती पाठवा.",
    "booking.name": "पूर्ण नाव",
    "booking.namePlaceholder": "पूर्ण नाव",
    "booking.phone": "फोन",
    "booking.phonePlaceholder": "फोन नंबर",
    "booking.saved": "बुकिंग सेव झाली. तुमच्या तपशीलांसह WhatsApp उघडत आहे...",
    "booking.creating": "तुमची बुकिंग विनंती तयार होत आहे...",
    "booking.selectDateError": "कृपया तारीख निवडा.",
    "booking.selectGuideError": "कृपया गाइड निवडा.",
    "booking.selectSlotError": "कृपया वेळ स्लॉट निवडा.",
    "booking.pastError": "जुनी तारीख बुक करता येत नाही.",
    "booking.tuesdayError": "मंगळवारी बुकिंग बंद असते. कृपया दुसरी तारीख निवडा.",
    "booking.happy": "आनंदी प्रवासी",
    "popup.title": "तुमच्या गाइडशी संपर्क करा",
    "popup.sahdevRole": "सर्टिफाइड लोकल गाइड",
    "popup.avinashRole": "हेरिटेज टूर स्पेशलिस्ट",
    "tours.title": "लोकप्रिय टूर",
    "about.eyebrow": "आमच्याबद्दल",
    "about.title": "स्थानिक तज्ज्ञांच्या नजरेतून एलोरा जाणून घ्या",
    "about.copy1": "आम्ही विश्वासू स्थानिक तज्ज्ञांसह एलोरा लेण्यांचे अस्सल गाइडेड टूर देतो, जे इतिहास, संस्कृती आणि लपलेल्या कथा जिवंत करतात.",
    "about.copy2": "आमचे ध्येय सोपे आहे - प्रामाणिक मार्गदर्शन, वैयक्तिक लक्ष आणि खोल स्थानिक माहितीसह अविस्मरणीय प्रवास अनुभव देणे.",
    "about.quote": "प्रत्येक प्रवास वैयक्तिक, लक्षात राहणारा आणि इतिहासाशी जोडलेला असावा.",
    "about.guides": "तुमच्या गाइड्सना भेटा",
    "guide.sahdev.bio": "एलोरा लेण्यांचा लपलेला इतिहास, संस्कृती, वारसा आणि कथा सांगण्याची आवड.",
    "guide.avinash.bio": "जिज्ञासू प्रवाशांना अस्सल स्थानिक अनुभवांसह एलोरा दाखवण्यात मदत करतात.",
    "why.title": "आम्हाला का निवडावे?",
    "why.expert": "तज्ज्ञ स्थानिक गाइड",
    "why.expertCopy": "माहितगार आणि मैत्रीपूर्ण वैयक्तिक मार्गदर्शन.",
    "why.handpicked": "निवडक अनुभव",
    "why.handpickedCopy": "अविस्मरणीय प्रवासासाठी खास टूर.",
    "why.secure": "सुरक्षित बुकिंग",
    "why.secureCopy": "WhatsApp पुष्टीसह ऑनलाइन बुकिंग.",
    "why.price": "सर्वोत्तम किंमत हमी",
    "why.priceCopy": "प्रत्येक पॅकेजसाठी स्पष्ट किंमत.",
    "why.support": "24/7 ग्राहक सपोर्ट",
    "why.supportCopy": "तुमच्या मदतीसाठी आम्ही नेहमी उपलब्ध आहोत.",
    "reviews.title": "आमचे प्रवासी काय म्हणतात",
    "reviews.add": "तुमचा रिव्ह्यू जोडा",
    "reviews.namePlaceholder": "तुमचे नाव",
    "reviews.messagePlaceholder": "तुमचा रिव्ह्यू लिहा",
    "reviews.submit": "रिव्ह्यू सबमिट करा",
    "reviews.saving": "रिव्ह्यू सेव होत आहे...",
    "reviews.saved": "रिव्ह्यू यशस्वीपणे जोडला.",
    "reviews.emptyTitle": "अजून रिव्ह्यू नाहीत",
    "reviews.emptyMeta": "तुमचा रिव्ह्यू जोडा",
    "reviews.emptyCopy": "तुमचा अनुभव शेअर करणारे पहिले प्रवासी बना.",
    "newsletter.title": "न्यूजलेटर",
    "newsletter.copy": "ऑफर्स आणि प्रवास टिप्स मिळवण्यासाठी सबस्क्राइब करा.",
    "newsletter.placeholder": "तुमचा ईमेल टाका",
    "newsletter.button": "सबस्क्राइब",
    "newsletter.saving": "सबस्क्राइब होत आहे...",
    "newsletter.saved": "यशस्वीपणे सबस्क्राइब झाले.",
    "footer.copy": "तज्ज्ञ स्थानिक गाइडसोबत एलोरा लेणी पाहण्यासाठी तुमचा विश्वासू साथीदार.",
    "footer.quick": "क्विक लिंक्स",
    "footer.topTours": "टॉप टूर",
    "footer.contact": "संपर्क",
    "footer.location": "एलोरा, औरंगाबाद, महाराष्ट्र, भारत",
    "footer.rights": "कॉपीराइट 2026 Ellora Caves Tours. सर्व हक्क राखीव.",
  },
};
const QUICK_I18N = {
  fr: {
    "common.selectGuide": "Choisir un guide",
    "common.selectDate": "Choisir une date",
    "common.selectTimeSlot": "Choisir un créneau",
    "common.selectTour": "Choisir un circuit",
    "common.people": "Nombre de personnes",
    "common.noSlots": "Aucun créneau disponible",
    "common.booked": "Réservé",
    "booking.name": "Nom complet",
    "booking.namePlaceholder": "Votre nom",
    "booking.phone": "Téléphone",
    "booking.phonePlaceholder": "Numéro de téléphone",
    "reviews.namePlaceholder": "Votre nom",
    "reviews.messagePlaceholder": "Écrivez votre avis",
    "newsletter.placeholder": "Entrez votre e-mail",
  },
  es: {
    "common.selectGuide": "Seleccionar guía",
    "common.selectDate": "Seleccionar fecha",
    "common.selectTimeSlot": "Seleccionar horario",
    "common.selectTour": "Seleccionar tour",
    "common.people": "Número de personas",
    "common.noSlots": "No hay horarios disponibles",
    "common.booked": "Reservado",
    "booking.name": "Nombre completo",
    "booking.namePlaceholder": "Tu nombre",
    "booking.phone": "Teléfono",
    "booking.phonePlaceholder": "Número de teléfono",
    "reviews.namePlaceholder": "Tu nombre",
    "reviews.messagePlaceholder": "Escribe tu reseña",
    "newsletter.placeholder": "Introduce tu correo",
  },
  de: {
    "common.selectGuide": "Guide auswählen",
    "common.selectDate": "Datum auswählen",
    "common.selectTimeSlot": "Zeitfenster auswählen",
    "common.selectTour": "Tour auswählen",
    "common.people": "Anzahl der Personen",
    "common.noSlots": "Keine Zeiten verfügbar",
    "common.booked": "Gebucht",
    "booking.name": "Vollständiger Name",
    "booking.namePlaceholder": "Ihr Name",
    "booking.phone": "Telefon",
    "booking.phonePlaceholder": "Telefonnummer",
    "reviews.namePlaceholder": "Ihr Name",
    "reviews.messagePlaceholder": "Bewertung schreiben",
    "newsletter.placeholder": "E-Mail eingeben",
  },
  it: {
    "common.selectGuide": "Seleziona guida",
    "common.selectDate": "Seleziona data",
    "common.selectTimeSlot": "Seleziona fascia oraria",
    "common.selectTour": "Seleziona tour",
    "common.people": "Numero di persone",
    "common.noSlots": "Nessuna fascia disponibile",
    "common.booked": "Prenotato",
    "booking.name": "Nome completo",
    "booking.namePlaceholder": "Il tuo nome",
    "booking.phone": "Telefono",
    "booking.phonePlaceholder": "Numero di telefono",
    "reviews.namePlaceholder": "Il tuo nome",
    "reviews.messagePlaceholder": "Scrivi la tua recensione",
    "newsletter.placeholder": "Inserisci la tua email",
  },
  pt: {
    "common.selectGuide": "Selecionar guia",
    "common.selectDate": "Selecionar data",
    "common.selectTimeSlot": "Selecionar horário",
    "common.selectTour": "Selecionar passeio",
    "common.people": "Número de pessoas",
    "common.noSlots": "Nenhum horário disponível",
    "common.booked": "Reservado",
    "booking.name": "Nome completo",
    "booking.namePlaceholder": "Seu nome",
    "booking.phone": "Telefone",
    "booking.phonePlaceholder": "Número de telefone",
    "reviews.namePlaceholder": "Seu nome",
    "reviews.messagePlaceholder": "Escreva sua avaliação",
    "newsletter.placeholder": "Digite seu e-mail",
  },
  ar: {
    "common.selectGuide": "اختر المرشد",
    "common.selectDate": "اختر التاريخ",
    "common.selectTimeSlot": "اختر الوقت",
    "common.selectTour": "اختر الجولة",
    "common.people": "عدد الأشخاص",
    "common.noSlots": "لا توجد أوقات متاحة",
    "common.booked": "محجوز",
    "booking.name": "الاسم الكامل",
    "booking.namePlaceholder": "اسمك",
    "booking.phone": "الهاتف",
    "booking.phonePlaceholder": "رقم الهاتف",
    "reviews.namePlaceholder": "اسمك",
    "reviews.messagePlaceholder": "اكتب تقييمك",
    "newsletter.placeholder": "أدخل بريدك الإلكتروني",
  },
  ja: {
    "common.selectGuide": "ガイドを選択",
    "common.selectDate": "日付を選択",
    "common.selectTimeSlot": "時間帯を選択",
    "common.selectTour": "ツアーを選択",
    "common.people": "人数",
    "common.noSlots": "利用可能な時間はありません",
    "common.booked": "予約済み",
    "booking.name": "氏名",
    "booking.namePlaceholder": "お名前",
    "booking.phone": "電話",
    "booking.phonePlaceholder": "電話番号",
    "reviews.namePlaceholder": "お名前",
    "reviews.messagePlaceholder": "レビューを書く",
    "newsletter.placeholder": "メールアドレスを入力",
  },
  ko: {
    "common.selectGuide": "가이드 선택",
    "common.selectDate": "날짜 선택",
    "common.selectTimeSlot": "시간대 선택",
    "common.selectTour": "투어 선택",
    "common.people": "인원 수",
    "common.noSlots": "이용 가능한 시간이 없습니다",
    "common.booked": "예약됨",
    "booking.name": "전체 이름",
    "booking.namePlaceholder": "이름",
    "booking.phone": "전화",
    "booking.phonePlaceholder": "전화번호",
    "reviews.namePlaceholder": "이름",
    "reviews.messagePlaceholder": "리뷰 작성",
    "newsletter.placeholder": "이메일 입력",
  },
  "zh-CN": {
    "common.selectGuide": "选择导游",
    "common.selectDate": "选择日期",
    "common.selectTimeSlot": "选择时间段",
    "common.selectTour": "选择行程",
    "common.people": "人数",
    "common.noSlots": "没有可用时间",
    "common.booked": "已预订",
    "booking.name": "全名",
    "booking.namePlaceholder": "您的姓名",
    "booking.phone": "电话",
    "booking.phonePlaceholder": "电话号码",
    "reviews.namePlaceholder": "您的姓名",
    "reviews.messagePlaceholder": "写下您的评价",
    "newsletter.placeholder": "输入您的邮箱",
  },
  ru: {
    "common.selectGuide": "Выберите гида",
    "common.selectDate": "Выберите дату",
    "common.selectTimeSlot": "Выберите время",
    "common.selectTour": "Выберите тур",
    "common.people": "Количество людей",
    "common.noSlots": "Нет доступных слотов",
    "common.booked": "Забронировано",
    "booking.name": "Полное имя",
    "booking.namePlaceholder": "Ваше имя",
    "booking.phone": "Телефон",
    "booking.phonePlaceholder": "Номер телефона",
    "reviews.namePlaceholder": "Ваше имя",
    "reviews.messagePlaceholder": "Напишите отзыв",
    "newsletter.placeholder": "Введите email",
  },
  bn: {
    "common.selectGuide": "গাইড নির্বাচন করুন",
    "common.selectDate": "তারিখ নির্বাচন করুন",
    "common.selectTimeSlot": "সময় নির্বাচন করুন",
    "common.selectTour": "ট্যুর নির্বাচন করুন",
    "common.people": "মানুষের সংখ্যা",
    "common.noSlots": "কোনো সময় উপলব্ধ নেই",
    "common.booked": "বুকড",
    "booking.name": "পূর্ণ নাম",
    "booking.namePlaceholder": "আপনার নাম",
    "booking.phone": "ফোন",
    "booking.phonePlaceholder": "ফোন নম্বর",
    "reviews.namePlaceholder": "আপনার নাম",
    "reviews.messagePlaceholder": "আপনার রিভিউ লিখুন",
    "newsletter.placeholder": "আপনার ইমেল লিখুন",
  },
  ta: {
    "common.selectGuide": "வழிகாட்டியை தேர்வு செய்யவும்",
    "common.selectDate": "தேதியை தேர்வு செய்யவும்",
    "common.selectTimeSlot": "நேரத்தை தேர்வு செய்யவும்",
    "common.selectTour": "சுற்றுலாவை தேர்வு செய்யவும்",
    "common.people": "மக்கள் எண்ணிக்கை",
    "common.noSlots": "நேரங்கள் இல்லை",
    "common.booked": "முன்பதிவு செய்யப்பட்டது",
    "booking.name": "முழு பெயர்",
    "booking.namePlaceholder": "உங்கள் பெயர்",
    "booking.phone": "தொலைபேசி",
    "booking.phonePlaceholder": "தொலைபேசி எண்",
    "reviews.namePlaceholder": "உங்கள் பெயர்",
    "reviews.messagePlaceholder": "உங்கள் விமர்சனத்தை எழுதுங்கள்",
    "newsletter.placeholder": "உங்கள் மின்னஞ்சலை உள்ளிடவும்",
  },
  te: {
    "common.selectGuide": "గైడ్ ఎంచుకోండి",
    "common.selectDate": "తేదీ ఎంచుకోండి",
    "common.selectTimeSlot": "సమయం ఎంచుకోండి",
    "common.selectTour": "టూర్ ఎంచుకోండి",
    "common.people": "వ్యక్తుల సంఖ్య",
    "common.noSlots": "సమయాలు అందుబాటులో లేవు",
    "common.booked": "బుక్ అయింది",
    "booking.name": "పూర్తి పేరు",
    "booking.namePlaceholder": "మీ పేరు",
    "booking.phone": "ఫోన్",
    "booking.phonePlaceholder": "ఫోన్ నంబర్",
    "reviews.namePlaceholder": "మీ పేరు",
    "reviews.messagePlaceholder": "మీ సమీక్ష రాయండి",
    "newsletter.placeholder": "మీ ఇమెయిల్ నమోదు చేయండి",
  },
};

function t(key) {
  return I18N[currentLanguage]?.[key] || QUICK_I18N[currentLanguage]?.[key] || I18N.en[key] || key;
}

function setText(selector, key, index = 0) {
  const element = document.querySelectorAll(selector)[index];
  if (element) element.textContent = t(key);
}

function setPlaceholder(selector, key, index = 0) {
  const element = document.querySelectorAll(selector)[index];
  if (element) element.placeholder = t(key);
}

function applyLanguage() {
  document.documentElement.lang = currentLanguage;
  document.querySelector("#languageToggle")?.replaceChildren();
  document.querySelector("#languageToggle")?.insertAdjacentHTML("afterbegin", '<i class="fa-solid fa-globe"></i> Language');
  setText(".language-panel-head strong", "language.choose");
  setText(".language-panel-head span", "language.translate");
  setText(".all-language-row span", "language.all");
  document.querySelectorAll(".quick-language-grid button").forEach((button) => {
    button.classList.toggle("active", button.dataset.googleLang === currentLanguage);
    button.textContent = LANGUAGE_LABELS[button.dataset.googleLang] || button.dataset.googleLang;
  });

  const heroTitle = document.querySelector(".hero h1");
  if (heroTitle) {
    if (currentLanguage === "en") {
      heroTitle.innerHTML = 'Explore <span class="accent">Ellora Caves</span><span>With Your</span><span>Local Guide</span>';
    } else if (currentLanguage === "hi") {
      heroTitle.innerHTML = 'अपने स्थानीय गाइड के साथ <span class="accent">एलोरा गुफाएं</span> देखें';
    } else {
      heroTitle.innerHTML = 'तुमच्या स्थानिक गाइडसोबत <span class="accent">एलोरा लेणी</span> अनुभवा';
    }
  }
  if (heroTitle && !["en", "hi", "mr"].includes(currentLanguage)) {
    heroTitle.innerHTML = 'Explore <span class="accent">Ellora Caves</span><span>With Your</span><span>Local Guide</span>';
  }

  const navLinks = document.querySelectorAll(".nav > a");
  const navKeys = ["nav.home", "nav.tours", "nav.about", "nav.reviews", "nav.contact", "nav.admin"];
  navKeys.forEach((key, index) => {
    if (!navLinks[index]) return;
    if (key === "nav.admin") {
      navLinks[index].innerHTML = `${t(key)} <i class="fa-solid fa-user"></i>`;
    } else {
      navLinks[index].textContent = t(key);
    }
  });

  setText(".hero-copy p", "hero.copy");
  setText(".hero-buttons .open-booking", "common.bookNow");
  setText("#openGuidePopup", "common.chatWhatsapp");
  document.querySelector("#openGuidePopup")?.insertAdjacentHTML("afterbegin", '<i class="fab fa-whatsapp"></i> ');

  const trustLabels = document.querySelectorAll(".hero-copy [style*='display:flex'] > span");
  ["trust.guides", "trust.price", "trust.support", "trust.instant"].forEach((key, index) => {
    if (trustLabels[index]) trustLabels[index].textContent = t(key);
  });

  document.querySelectorAll(".booking-form").forEach((form) => {
    form.querySelector("h2").textContent = t("booking.title");
    form.querySelector("p").textContent = t("booking.copy");
    const labels = form.querySelectorAll("label span");
    const keys = ["booking.name", "booking.phone", "common.selectGuide", "common.selectDate", "common.selectTimeSlot", "common.selectTour", "common.people"];
    keys.forEach((key, index) => {
      if (labels[index]) labels[index].textContent = t(key);
    });
    const nameInput = form.querySelector("input[name='name']");
    const phoneInput = form.querySelector("input[name='phone']");
    const dateInput = form.querySelector("input[name='date']");
    if (nameInput) nameInput.placeholder = t("booking.namePlaceholder");
    if (phoneInput) phoneInput.placeholder = t("booking.phonePlaceholder");
    if (dateInput) dateInput.placeholder = t("common.selectDate");
    const button = form.querySelector("button[type='submit']");
    if (button) button.textContent = t("common.bookNow");
  });
  setText(".happy-travelers strong", "booking.happy");

  setText("#guidePopup h3", "popup.title");
  setText(".guide-popup-card p", "popup.sahdevRole", 0);
  setText(".guide-popup-card p", "popup.avinashRole", 1);
  document.querySelectorAll(".guide-chat-btn").forEach((button) => {
    button.innerHTML = `<i class="fab fa-whatsapp"></i>${t("common.sendMessage")}`;
  });

  setText("#tours .section-head h2", "tours.title");
  setText("#about span", "about.eyebrow");
  setText("#about h2", "about.title");
  setText("#about p", "about.copy1", 0);
  setText("#about p", "about.copy2", 1);
  setText("#about p", "about.quote", 2);
  setText("#about h3", "about.guides");
  setText("#about div[style*='padding:24px'] p", "popup.sahdevRole", 0);
  setText("#about div[style*='padding:24px'] p", "guide.sahdev.bio", 1);
  setText("#about div[style*='padding:24px'] p", "popup.avinashRole", 2);
  setText("#about div[style*='padding:24px'] p", "guide.avinash.bio", 3);
  document.querySelectorAll("#about .btn-outline").forEach((button) => {
    button.innerHTML = `<i class="fab fa-whatsapp"></i>${t("common.chatWhatsapp")}`;
  });

  setText("div > h2", "why.title", 1);
  const featureTitles = document.querySelectorAll(".features h3");
  const featureCopies = document.querySelectorAll(".features p");
  ["why.expert", "why.handpicked", "why.secure", "why.price", "why.support"].forEach((key, index) => {
    if (featureTitles[index]) featureTitles[index].textContent = t(key);
  });
  ["why.expertCopy", "why.handpickedCopy", "why.secureCopy", "why.priceCopy", "why.supportCopy"].forEach((key, index) => {
    if (featureCopies[index]) featureCopies[index].textContent = t(key);
  });

  setText("#reviews .section-head h2", "reviews.title");
  setText("#reviewForm h3", "reviews.add");
  setPlaceholder("#reviewForm input[name='name']", "reviews.namePlaceholder");
  setPlaceholder("#reviewForm textarea", "reviews.messagePlaceholder");
  setText("#reviewForm button", "reviews.submit");

  setText(".footer-grid > div p", "footer.copy", 0);
  setText(".footer-grid h3", "footer.quick", 0);
  setText(".footer-grid h3", "footer.topTours", 1);
  setText(".footer-grid h3", "footer.contact", 2);
  setText(".footer-grid h3", "newsletter.title", 3);
  setText(".newsletter p", "newsletter.copy");
  setPlaceholder(".newsletter input", "newsletter.placeholder");
  setText(".newsletter button", "newsletter.button");
  setText(".footer-bottom p", "footer.rights", 0);

  renderGuideSelects();
  renderTours();
  document.querySelectorAll(".booking-form").forEach((form) => refreshTimeSlots(form).catch(() => {}));
}

async function apiJson(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error("Server is not running. Start server.mjs and refresh.");
  }
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      "Server returned invalid response. Please refresh and try again.",
    );
  }
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

function updateHeaderBackground() {
  siteHeader?.classList.toggle("scrolled", window.scrollY > 24);
}

window.addEventListener("scroll", updateHeaderBackground, { passive: true });
updateHeaderBackground();

menuToggle?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");

  headerActions?.classList.toggle("open", isOpen);

  menuToggle.classList.toggle("active");

  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    headerActions?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

function setManualLanguage(lang) {
  currentLanguage = lang;
  localStorage.setItem(LANGUAGE_KEY, currentLanguage);
  applyLanguage();
}

function changeGoogleLanguage(lang) {
  const select = document.querySelector(".goog-te-combo");
  if (!select) return false;
  select.value = lang;
  select.dispatchEvent(new Event("change"));
  return true;
}

function requestGoogleLanguage(lang, attempts = 0) {
  if (changeGoogleLanguage(lang) || attempts > 24) return;
  window.setTimeout(() => requestGoogleLanguage(lang, attempts + 1), 250);
}

function loadGoogleTranslate() {
  if (document.querySelector("script[data-google-translate]")) return;
  window.googleTranslateElementInit = () => {
    new window.google.translate.TranslateElement(
      {
        pageLanguage: "en",
        autoDisplay: false,
      },
      "google_translate_element",
    );
  };
  const script = document.createElement("script");
  script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  script.async = true;
  script.dataset.googleTranslate = "true";
  document.head.appendChild(script);
}

document.querySelector("#languageToggle")?.addEventListener("click", () => {
  const panel = document.querySelector("#languagePanel");
  const isHidden = panel?.hidden;
  if (!panel) return;
  panel.hidden = !isHidden;
  document.querySelector("#languageToggle")?.setAttribute("aria-expanded", String(isHidden));
});

document.querySelector("#languagePanel")?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-google-lang]");
  if (!button) return;
  const lang = button.dataset.googleLang;
  setManualLanguage(lang);
  requestGoogleLanguage(lang);
  document.querySelector("#languagePanel").hidden = true;
  document.querySelector("#languageToggle")?.setAttribute("aria-expanded", "false");
});

document.addEventListener("change", (event) => {
  if (!event.target.matches(".goog-te-combo")) return;
  const lang = event.target.value || "en";
  setManualLanguage(lang);
});

document.addEventListener("click", (event) => {
  const languageBox = event.target.closest(".language-switcher");
  if (languageBox) return;
  const panel = document.querySelector("#languagePanel");
  if (panel) panel.hidden = true;
  document.querySelector("#languageToggle")?.setAttribute("aria-expanded", "false");
});

loadGoogleTranslate();

function todayString() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function isTuesday(dateString) {
  return new Date(`${dateString}T00:00:00`).getDay() === 2;
}

function applyDateRules() {
  document.querySelectorAll("input[name='date']").forEach((input) => {
    input.min = todayString();
  });
}

function money(value) {
  return `INR ${Number(value).toLocaleString("en-IN")}`;
}

function selectedTourName(tourId) {
  return tours.find((tour) => tour.id === tourId)?.name || tourId || "";
}

function selectedGuideName(guideId) {
  return guides.find((guide) => guide.id === guideId)?.name || guideId || "";
}

function formPayload(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function bookingMessage(payload) {
  return [
    "New Ellora Caves Tour Booking",
    `Full Name: ${payload.name || ""}`,
    `Contact No: ${payload.phone || ""}`,
    `Guide: ${selectedGuideName(payload.guideId)}`,
    `Date: ${payload.date || ""}`,
    `Time Slot: ${payload.timeSlot || ""}`,
    `Selected Tour: ${selectedTourName(payload.tourId)}`,
    `Number of People: ${payload.people || ""}`,
  ].join("\n");
}

function openWhatsApp(payload) {
  const text = encodeURIComponent(bookingMessage(payload));
  window.open(
    `https://wa.me/${ADMIN_WHATSAPP}?text=${text}`,
    "_blank",
    "noopener",
  );
}

async function refreshTimeSlots(form) {
  const date = form.querySelector("input[name='date']")?.value;
  const guideId = form.querySelector("select[name='guideId']")?.value || "";
  const slotSelect = form.querySelector("select[name='timeSlot']");
  if (!slotSelect) return;
  slotSelect.innerHTML = `<option value="">${t("common.selectTimeSlot")}</option>`;
  if (!date) {
    TIME_SLOTS.forEach((slot) =>
      slotSelect.insertAdjacentHTML(
        "beforeend",
        `<option value="${slot}">${slot}</option>`,
      ),
    );
    return;
  }
  if (date < todayString() || isTuesday(date)) {
    slotSelect.innerHTML = `<option value="">${t("common.noSlots")}</option>`;
    return;
  }
  let data = { bookedSlots: [] };
  try {
    data = await apiJson(
      `/api/availability?date=${encodeURIComponent(date)}&guideId=${encodeURIComponent(guideId)}`,
    );
  } catch {
    data = { bookedSlots: [] };
  }
  const booked = new Set(data.bookedSlots || []);
  TIME_SLOTS.forEach((slot) => {
    const disabled = booked.has(slot) ? "disabled" : "";
    const label = booked.has(slot) ? `${slot} - ${t("common.booked")}` : slot;
    slotSelect.insertAdjacentHTML(
      "beforeend",
      `<option value="${slot}" ${disabled}>${label}</option>`,
    );
  });
}

function renderTours() {
  document.querySelectorAll("select[name='tourId']").forEach((select) => {
    const current = select.value;
    const guideId =
      select.closest("form")?.querySelector("select[name='guideId']")?.value ||
      "";
    const availableTours = guideId
      ? tours.filter((tour) => !tour.guide_id || tour.guide_id === guideId)
      : tours;
    select.innerHTML =
      `<option value="">${t("common.selectTour")}</option>` +
      availableTours
        .map(
          (tour) =>
            `<option value="${tour.id}">${tour.name} - ${money(tour.price)}</option>`,
        )
        .join("");
    if (availableTours.some((tour) => tour.id === current))
      select.value = current;
  });

  const grid = document.querySelector("#tourGrid");
  if (grid) {
    grid.innerHTML = tours
      .map(
        (tour, index) => `
      <article class="tour-card">
        <div class="tour-img pos-${index + 1}"><span>${tour.badge}</span></div>
        <div class="tour-body">
          <h3>${tour.name}</h3>
          <p>${tour.duration} &nbsp;&nbsp; ${tour.people_range}</p>
          <div class="rating">5 stars <small>(${tour.rating})</small><strong>${money(tour.price)} <em>/group</em></strong></div>
          <button class="tour-book-btn open-booking" type="button" data-tour="${tour.id}">${t("common.bookNow")} -></button>
        </div>
      </article>
    `,
      )
      .join("");
  }
}

function renderGuideSelects() {
  document.querySelectorAll("select[name='guideId']").forEach((select) => {
    const current = select.value || "sahdev-ravate";
    select.innerHTML =
      `<option value="">${t("common.selectGuide")}</option>` +
      guides
        .map((guide) => `<option value="${guide.id}">${guide.name}</option>`)
        .join("");
    select.value = guides.some((guide) => guide.id === current)
      ? current
      : guides[0]?.id || "";
  });
}

async function loadGuides() {
  guides = DEFAULT_GUIDES;
  renderGuideSelects();
  try {
    const data = await apiJson("/api/guides");
    guides = data.guides?.length ? data.guides : DEFAULT_GUIDES;
    renderGuideSelects();
  } catch {
    guides = DEFAULT_GUIDES;
    renderGuideSelects();
  }
}

async function loadTours() {
  tours = DEFAULT_TOURS;
  renderTours();
  const data = await apiJson("/api/tours");
  tours = data.tours?.length ? data.tours : DEFAULT_TOURS;
  renderTours();
  applyTourFromUrl();
}

function applyTourFromUrl() {
  const selected = new URLSearchParams(window.location.search).get("tour");
  if (!selected) return;
  document.querySelectorAll("select[name='tourId']").forEach((select) => {
    select.value = selected;
  });
  openBookingOverlay(selected);
}

function openBookingOverlay(tourId = "") {
  bookingOverlay.hidden = false;
  document.body.classList.add("modal-open");
  if (tourId) {
    bookingOverlay
      .querySelectorAll("select[name='tourId']")
      .forEach((select) => {
        select.value = tourId;
      });
  }
  bookingOverlay
    .querySelectorAll("select[name='guideId']")
    .forEach((select) => {
      if (!select.value) select.value = guides[0]?.id || "sahdev-ravate";
    });
  bookingOverlay.querySelector("input[name='name']")?.focus();
}

function closeOverlay() {
  bookingOverlay.hidden = true;
  document.body.classList.remove("modal-open");
}

document.addEventListener("click", (event) => {
  const trigger = event.target.closest(".open-booking");
  if (!trigger) return;
  event.preventDefault();
  openBookingOverlay(trigger.dataset.tour || "");
});

closeBookingOverlay?.addEventListener("click", closeOverlay);
bookingOverlay?.addEventListener("click", (event) => {
  if (event.target === bookingOverlay) closeOverlay();
});

document.querySelectorAll(".booking-form").forEach((form) => {
  refreshTimeSlots(form).catch(() => {});
  form
    .querySelector("input[name='date']")
    ?.addEventListener("change", () => refreshTimeSlots(form));
  form
    .querySelector("select[name='guideId']")
    ?.addEventListener("change", () => {
      renderTours();
      refreshTimeSlots(form);
    });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = form.querySelector(".form-message");
    const payload = formPayload(form);
    if (!payload.date) {
      message.textContent = t("booking.selectDateError");
      return;
    }
    if (!payload.guideId) {
      message.textContent = t("booking.selectGuideError");
      return;
    }
    if (!payload.timeSlot) {
      message.textContent = t("booking.selectSlotError");
      return;
    }
    if (payload.date < todayString()) {
      message.textContent = t("booking.pastError");
      return;
    }
    if (isTuesday(payload.date)) {
      message.textContent = t("booking.tuesdayError");
      return;
    }
    message.textContent = t("booking.creating");
    try {
      await apiJson("/api/bookings", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      message.textContent = t("booking.saved");
      openWhatsApp(payload);
      await refreshTimeSlots(form);
    } catch (error) {
      message.textContent = error.message;
    }
  });
});

document
  .querySelector("#newsletterForm")
  ?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const message = form.querySelector(".form-message");
    message.textContent = t("newsletter.saving");
    try {
      await apiJson("/api/newsletter", {
        method: "POST",
        body: JSON.stringify(formPayload(form)),
      });
      message.textContent = t("newsletter.saved");
    } catch (error) {
      message.textContent = error.message;
    }
  });

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function loadReviews() {
  const grid = document.querySelector("#reviewGrid");
  if (!grid) return;
  try {
    const data = await apiJson("/api/reviews");
    if (!data.reviews?.length) {
      grid.innerHTML =
        `<article><strong>${t("reviews.emptyTitle")}</strong><span>${t("reviews.emptyMeta")}</span><p>${t("reviews.emptyCopy")}</p></article>`;
      return;
    }
    grid.innerHTML = data.reviews
      .map(
        (review) => `
      <article>
        ${review.image_path ? `<img class="review-photo" src="${review.image_path}" alt="${review.name} review image">` : ""}
        <strong>${review.name}</strong>
        <span>${review.rating} stars</span>
        <p>"${review.message}"</p>
      </article>
    `,
      )
      .join("");
  } catch {
    grid.innerHTML =
      "<article><strong>Reviews unavailable</strong><span>Try again later</span><p>Start the server to load reviews.</p></article>";
  }
}

document
  .querySelector("#reviewForm")
  ?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const message = form.querySelector(".form-message");
    const payload = formPayload(form);
    message.textContent = t("reviews.saving");
    try {
      const file = form.elements.image.files[0];
      payload.imageData = await fileToDataUrl(file);
      payload.guideId = payload.guideId || guides[0]?.id || "sahdev-ravate";
      delete payload.image;
      await apiJson("/api/reviews", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      form.reset();
      message.textContent = t("reviews.saved");
      await loadReviews();
    } catch (error) {
      message.textContent = error.message;
    }
  });

applyDateRules();
applyLanguage();
loadGuides()
  .then(loadTours)
  .then(applyLanguage)
  .catch(() => {
    guides = DEFAULT_GUIDES;
    tours = DEFAULT_TOURS;
    renderGuideSelects();
    renderTours();
    applyLanguage();
  });
loadReviews().then(applyLanguage);

const guidePopup = document.getElementById("guidePopup");

const openGuidePopup = document.getElementById("openGuidePopup");

const closeGuidePopup = document.getElementById("closeGuidePopup");

openGuidePopup?.addEventListener("click", () => {
  guidePopup.classList.add("active");
});

closeGuidePopup?.addEventListener("click", () => {
  guidePopup.classList.remove("active");
});

guidePopup?.addEventListener("click", (e) => {
  if (e.target === guidePopup) {
    guidePopup.classList.remove("active");
  }
});
