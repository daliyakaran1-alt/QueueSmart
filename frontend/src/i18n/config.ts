import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Built-in translations
const resources = {
  en: {
    translation: {
      // Greetings
      "greeting": "Good Morning",
      "welcome_back": "Welcome back",
      
      // Search
      "search_placeholder1": "Search salons...",
      "search_placeholder2": "Find a doctor...",
      "search_placeholder3": "Book a bank token...",
      
      // Landing
      "book_queue": "Book a Queue",
      "for_businesses": "For Businesses",
      "hero_title": "Your Time is Precious.",
      "hero_subtitle": "Never Wait Blindly Again.",
      "how_it_works": "How QueueSmart Works",
      "explore_categories": "Explore Categories",
      "testimonials": "What People Say",
      "ready_cta": "Ready to stop waiting?",
      "get_started": "Get Started for Free",
      
      // Navigation
      "home": "Home",
      "bookings": "Bookings",
      "queue": "Queue",
      "profile": "Profile",
      "explore": "Explore",
      
      // Booking
      "select_service": "Select Service",
      "choose_datetime": "Choose Date & Time",
      "confirm_booking": "Confirm Booking",
      "booking_confirmed": "Booking Confirmed!",
      "cancel_booking": "Cancel Booking",
      "reschedule": "Reschedule",
      
      // Queue
      "live_queue": "Live Queue",
      "your_position": "Your Position",
      "estimated_wait": "Estimated Wait",
      "currently_serving": "Currently Serving",
      
      // Profile
      "profile_settings": "Profile & Settings",
      "edit_profile": "Edit Profile",
      "favourites": "Favourites",
      "notifications": "Notifications",
      "language": "Language",
      "theme": "Theme",
      "sign_out": "Sign Out",
      
      // Admin
      "dashboard": "Dashboard",
      "analytics": "Analytics",
      "services": "Services",
      "settings": "Settings",
      "call_next": "Call Next",
      "mark_served": "Mark Served",
      "pause_queue": "Pause Queue",
      "resume_queue": "Resume Queue",
      
      // Status
      "active": "Active",
      "upcoming": "Upcoming",
      "past": "Past",
      "cancelled": "Cancelled",
      "completed": "Completed",
    }
  },
  hi: {
    translation: {
      "greeting": "शुभ प्रभात",
      "welcome_back": "वापसी पर स्वागत है",
      "search_placeholder1": "सैलून खोजें...",
      "search_placeholder2": "डॉक्टर खोजें...",
      "search_placeholder3": "बैंक टोकन बुक करें...",
      "book_queue": "कतार बुक करें",
      "for_businesses": "व्यवसायों के लिए",
      "hero_title": "आपका समय अनमोल है।",
      "hero_subtitle": "अब बिना जानकारी इंतज़ार न करें।",
      "how_it_works": "QueueSmart कैसे काम करता है",
      "explore_categories": "श्रेणियां देखें",
      "testimonials": "लोग क्या कहते हैं",
      "ready_cta": "अब इंतज़ार बंद करें?",
      "get_started": "मुफ़्त में शुरू करें",
      "home": "होम",
      "bookings": "बुकिंग",
      "queue": "कतार",
      "profile": "प्रोफ़ाइल",
      "explore": "खोजें",
      "select_service": "सेवा चुनें",
      "choose_datetime": "तारीख और समय चुनें",
      "confirm_booking": "बुकिंग की पुष्टि करें",
      "booking_confirmed": "बुकिंग पुष्टि!",
      "cancel_booking": "बुकिंग रद्द करें",
      "reschedule": "दोबारा शेड्यूल करें",
      "live_queue": "लाइव कतार",
      "your_position": "आपकी स्थिति",
      "estimated_wait": "अनुमानित प्रतीक्षा",
      "currently_serving": "वर्तमान में सेवारत",
      "profile_settings": "प्रोफ़ाइल और सेटिंग्स",
      "edit_profile": "प्रोफ़ाइल संपादित करें",
      "favourites": "पसंदीदा",
      "notifications": "सूचनाएं",
      "language": "भाषा",
      "theme": "थीम",
      "sign_out": "साइन आउट",
      "dashboard": "डैशबोर्ड",
      "analytics": "विश्लेषण",
      "services": "सेवाएं",
      "settings": "सेटिंग्स",
      "call_next": "अगला बुलाएं",
      "mark_served": "सेवा पूर्ण",
      "pause_queue": "कतार रोकें",
      "resume_queue": "कतार जारी करें",
      "active": "सक्रिय",
      "upcoming": "आगामी",
      "past": "पिछला",
      "cancelled": "रद्द",
      "completed": "पूर्ण",
    }
  },
  mr: {
    translation: {
      "greeting": "शुभ प्रभात",
      "welcome_back": "पुन्हा स्वागत",
      "search_placeholder1": "सलून शोधा...",
      "search_placeholder2": "डॉक्टर शोधा...",
      "search_placeholder3": "बँक टोकन बुक करा...",
      "book_queue": "रांग बुक करा",
      "for_businesses": "व्यावसायिकांसाठी",
      "hero_title": "तुमचा वेळ अमूल्य आहे.",
      "hero_subtitle": "आता अंधाधुंद प्रतीक्षा नको.",
      "how_it_works": "QueueSmart कसे कार्य करते",
      "explore_categories": "श्रेण्या पहा",
      "testimonials": "लोक काय म्हणतात",
      "ready_cta": "प्रतीक्षा थांबवायची?",
      "get_started": "मोफत सुरू करा",
      "home": "मुख्यपृष्ठ",
      "bookings": "बुकिंग",
      "queue": "रांग",
      "profile": "प्रोफाईल",
      "explore": "शोधा",
      "select_service": "सेवा निवडा",
      "choose_datetime": "तारीख आणि वेळ निवडा",
      "confirm_booking": "बुकिंगची पुष्टी करा",
      "booking_confirmed": "बुकिंग पुष्टी!",
      "cancel_booking": "बुकिंग रद्द करा",
      "reschedule": "पुन्हा शेड्यूल करा",
      "live_queue": "लाइव्ह रांग",
      "your_position": "तुमची स्थिती",
      "estimated_wait": "अंदाजित प्रतीक्षा",
      "currently_serving": "सध्या सेवा देत",
      "profile_settings": "प्रोफाईल आणि सेटिंग्ज",
      "edit_profile": "प्रोफाईल संपादित करा",
      "favourites": "आवडीचे",
      "notifications": "सूचना",
      "language": "भाषा",
      "theme": "थीम",
      "sign_out": "साइन आउट",
      "dashboard": "डॅशबोर्ड",
      "analytics": "विश्लेषण",
      "services": "सेवा",
      "settings": "सेटिंग्ज",
      "call_next": "पुढचा बोलवा",
      "mark_served": "सेवा पूर्ण",
      "pause_queue": "रांग थांबवा",
      "resume_queue": "रांग सुरू करा",
      "active": "सक्रिय",
      "upcoming": "आगामी",
      "past": "मागील",
      "cancelled": "रद्द",
      "completed": "पूर्ण",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('app_language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
