import type { GalleryCategory, Language, NoticeCategory, PageSlug, WorkStatus } from '../types/database';

export function localizedText(
  lang: Language,
  en: string | null | undefined,
  mr: string | null | undefined
): string {
  if (lang === 'mr') {
    if (mr && mr.trim().length > 0) return mr;
    if (en && en.trim().length > 0) return en;
    return '';
  }
  if (en && en.trim().length > 0) return en;
  if (mr && mr.trim().length > 0) return mr;
  return '';
}

export function formatDate(dateStr: string | null | undefined, lang: Language): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(lang === 'mr' ? 'mr-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const NAV_ITEMS: Array<{ path: string; key: keyof typeof COPY['en']['nav'] }> = [
  { path: '/', key: 'home' },
  { path: '/about', key: 'about' },
  { path: '/village-profile', key: 'villageProfile' },
  { path: '/wards', key: 'wards' },
  { path: '/elected-members', key: 'electedMembers' },
  { path: '/staff', key: 'staff' },
  { path: '/gallery', key: 'gallery' },
  { path: '/notices', key: 'notices' },
  { path: '/development-works', key: 'developmentWorks' },
  { path: '/contact', key: 'contact' },
];

export const PAGE_SLUG_LABELS: Record<PageSlug, { en: string; mr: string }> = {
  about: { en: 'About Gram Panchayat', mr: 'ग्रामपंचायतीविषयी' },
  'village-profile': { en: 'Village Profile', mr: 'गावाची माहिती' },
  wards: { en: 'Wards', mr: 'प्रभाग / वॉर्ड' },
  'elected-members': { en: 'Elected Members', mr: 'लोकप्रतिनिधी' },
  staff: { en: 'Staff and Employees', mr: 'कर्मचारी वृंद' },
  notices: { en: 'Notices and Announcements', mr: 'सूचना व जाहिराती' },
  'development-works': { en: 'Development Works', mr: 'विकासकामे' },
  contact: { en: 'Contact Us', mr: 'संपर्क' },
};

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, { en: string; mr: string }> = {
  general: { en: 'General', mr: 'सर्वसाधारण' },
  village: { en: 'Village', mr: 'गाव' },
  gram_sabha: { en: 'Gram Sabha', mr: 'ग्रामसभा' },
  development: { en: 'Development Works', mr: 'विकासकामे' },
  events: { en: 'Events', mr: 'कार्यक्रम' },
  office: { en: 'Panchayat Office', mr: 'ग्रामपंचायत कार्यालय' },
};

export const NOTICE_CATEGORY_LABELS: Record<NoticeCategory, { en: string; mr: string }> = {
  announcement: { en: 'Announcement', mr: 'घोषणा' },
  gram_sabha: { en: 'Gram Sabha', mr: 'ग्रामसभा' },
  circular: { en: 'Circular', mr: 'परिपत्रक' },
  public_notice: { en: 'Public Notice', mr: 'जाहीर सूचना' },
};

export const WORK_STATUS_LABELS: Record<WorkStatus, { en: string; mr: string }> = {
  planned: { en: 'Planned', mr: 'नियोजित' },
  ongoing: { en: 'Ongoing', mr: 'सुरू असलेली कामे' },
  completed: { en: 'Completed', mr: 'पूर्ण झालेली कामे' },
};

export const COPY = {
  en: {
    officialPortal: 'Official Public Information Portal',
    gramPanchayatLabel: 'Gram Panchayat',
    talukaLabel: 'Taluka',
    districtLabel: 'District',
    stateLabel: 'State',
    adminLogin: 'Admin Login',
    adminPanel: 'Admin Dashboard',
    skipToContent: 'Skip to main content',
    textSize: 'Text Size',
    nav: {
      home: 'Home',
      about: 'About',
      villageProfile: 'Village Profile',
      wards: 'Wards',
      electedMembers: 'Elected Members',
      staff: 'Staff',
      gallery: 'Gallery',
      notices: 'Notices',
      developmentWorks: 'Development Works',
      contact: 'Contact Us',
    },
    home: {
      heroKicker: 'Local Self-Government Portal',
      heroTitlePrefix: 'Gram Panchayat',
      heroSubtitle: 'Official information, public notices, elected representatives, staff directory, development works, and village photo archive.',
      primaryCta: 'View Notices & Announcements',
      secondaryCta: 'Explore Village Profile',
      quickAccessHeading: 'Quick Access',
      metricsHeading: 'Published Portal Records',
      metricsSub: 'Counts reflect verified records published by the Gram Panchayat office.',
      metricWards: 'Published Wards',
      metricMembers: 'Elected Members',
      metricStaff: 'Staff & Employees',
      metricWorks: 'Development Works',
      leadershipHeading: 'Gram Panchayat Leadership',
      leadershipEmpty: 'Leadership details and verified photographs will appear here once updated by the Gram Panchayat office.',
      aboutHeading: 'About the Gram Panchayat',
      aboutEmpty: 'Official introduction, history, vision, and mission will be published here after verification from Gram Panchayat records.',
      readMore: 'Read full details',
      directoryHeading: 'Public Information Directory',
      directorySub: 'Structured access to all official information sections.',
      noticesHeading: 'Latest Notices & Announcements',
      viewAllNotices: 'View all notices',
      noticesEmpty: 'No public notices have been published yet.',
      galleryHeading: 'Photo Gallery Preview',
      viewAllPhotos: 'Open full gallery',
      galleryEmpty: 'Official village and event photographs can be uploaded directly in batches or ZIP archives through the Admin Dashboard.',
      contactStripTitle: 'Gram Panchayat Office Contact',
      contactStripCta: 'Open Contact Page',
      officialPhotoPending: 'Official photograph awaiting upload',
    },
    common: {
      awaitingUpdateTitle: 'Information awaiting official update',
      awaitingUpdateBody: 'Verified records for this section have not been published yet. Administrators can add bilingual content and attachments in the Admin Dashboard.',
      officialDocuments: 'Official Documents & PDF Attachments',
      openPdf: 'View PDF',
      noDocuments: 'No official PDF documents are attached to this page yet.',
      ward: 'Ward',
      all: 'All',
      searchPlaceholder: 'Search records...',
      viewDetails: 'View details',
      close: 'Close',
      backToHome: 'Back to Home',
      loading: 'Loading official records...',
      notProvided: 'Not provided yet',
      officeHours: 'Office Hours',
      address: 'Office Address',
      phone: 'Telephone',
      email: 'Official Email',
      lgdCode: 'LGD Code',
      censusCode: 'Census Code',
      pinCode: 'PIN Code',
      source: 'Source',
      tenure: 'Tenure',
      seats: 'Seats',
      reservation: 'Reservation Category',
      department: 'Department',
      timing: 'Office Timing',
      status: 'Status',
      year: 'Year',
      agency: 'Implementing Agency',
      category: 'Category',
      beforePhoto: 'Before',
      afterPhoto: 'After',
      previous: 'Previous',
      next: 'Next',
    },
    footer: {
      aboutCol: 'Gram Panchayat Portal',
      linksCol: 'Information Pages',
      usefulLinks: 'Useful Links',
      contactCol: 'Office Information',
      ownedBy: 'Content Owned by',
      followUs: 'Follow Us',
      socialLinkSoon: 'Official social link not added yet',
      backToTop: 'Back to top',
      disclaimer:
        'All official content, documents, and photographs on this portal are maintained exclusively by the respective Gram Panchayat administration.',
      projectIdLabel: 'Client Project ID',
      rights: 'All rights reserved.',
    },
  },
  mr: {
    officialPortal: 'अधिकृत सार्वजनिक माहिती पोर्टल',
    gramPanchayatLabel: 'ग्रामपंचायत',
    talukaLabel: 'तालुका',
    districtLabel: 'जिल्हा',
    stateLabel: 'राज्य',
    adminLogin: 'अ‍ॅडमिन लॉगिन',
    adminPanel: 'अ‍ॅडमिन डॅशबोर्ड',
    skipToContent: 'मुख्य मजकुराकडे जा',
    textSize: 'अक्षरांचा आकार',
    nav: {
      home: 'मुख्यपृष्ठ',
      about: 'ग्रामपंचायतीविषयी',
      villageProfile: 'गावाची माहिती',
      wards: 'प्रभाग',
      electedMembers: 'लोकप्रतिनिधी',
      staff: 'कर्मचारी',
      gallery: 'छायाचित्र दालन',
      notices: 'सूचना व जाहिराती',
      developmentWorks: 'विकासकामे',
      contact: 'संपर्क',
    },
    home: {
      heroKicker: 'स्थानिक स्वराज्य संस्था पोर्टल',
      heroTitlePrefix: 'ग्रामपंचायत',
      heroSubtitle: 'अधिकृत माहिती, जाहीर सूचना, लोकप्रतिनिधी, कर्मचारी वृंद, विकासकामे आणि गावाचे छायाचित्र दालन.',
      primaryCta: 'सूचना व जाहिराती पहा',
      secondaryCta: 'गावाची माहिती पहा',
      quickAccessHeading: 'जलद प्रवेश',
      metricsHeading: 'प्रकाशित पोर्टल नोंदी',
      metricsSub: 'आकडेवारी ग्रामपंचायत कार्यालयाने प्रकाशित केलेल्या सत्यापित नोंदींवर आधारित आहे.',
      metricWards: 'प्रकाशित प्रभाग',
      metricMembers: 'लोकप्रतिनिधी',
      metricStaff: 'कर्मचारी वृंद',
      metricWorks: 'विकासकामे',
      leadershipHeading: 'ग्रामपंचायत नेतृत्व',
      leadershipEmpty: 'ग्रामपंचायत कार्यालयाकडून सत्यापित माहिती आणि छायाचित्रे अद्ययावत केल्यानंतर येथे दिसतील.',
      aboutHeading: 'ग्रामपंचायतीविषयी',
      aboutEmpty: 'ग्रामपंचायतीच्या नोंदींची पडताळणी झाल्यानंतर अधिकृत परिचय, इतिहास, दृष्टीकोन आणि ध्येय येथे प्रकाशित केले जाईल.',
      readMore: 'सविस्तर वाचा',
      directoryHeading: 'सार्वजनिक माहिती विभाग',
      directorySub: 'सर्व अधिकृत माहिती विभागांमध्ये सुलभ प्रवेश.',
      noticesHeading: 'ताज्या सूचना व जाहिराती',
      viewAllNotices: 'सर्व सूचना पहा',
      noticesEmpty: 'अद्याप कोणतीही सार्वजनिक सूचना प्रकाशित करण्यात आलेली नाही.',
      galleryHeading: 'छायाचित्र दालन झलक',
      viewAllPhotos: 'संपूर्ण दालन पहा',
      galleryEmpty: 'अ‍ॅडमिन डॅशबोर्डद्वारे एकाच वेळी अनेक छायाचित्रे किंवा ZIP फाईल थेट अपलोड करता येतात.',
      contactStripTitle: 'ग्रामपंचायत कार्यालय संपर्क',
      contactStripCta: 'संपर्क पृष्ठ उघडा',
      officialPhotoPending: 'अधिकृत छायाचित्र अपलोड होणे बाकी आहे',
    },
    common: {
      awaitingUpdateTitle: 'अधिकृत माहिती अद्ययावत होणे बाकी आहे',
      awaitingUpdateBody: 'या विभागातील सत्यापित नोंदी अद्याप प्रकाशित झालेल्या नाहीत. प्रशासक अ‍ॅडमिन डॅशबोर्डमधून मराठी व इंग्रजी माहिती आणि PDF जोडू शकतात.',
      officialDocuments: 'अधिकृत कागदपत्रे व PDF संलग्नके',
      openPdf: 'PDF पहा',
      noDocuments: 'या पृष्ठासाठी अद्याप कोणतीही अधिकृत PDF जोडलेली नाही.',
      ward: 'प्रभाग',
      all: 'सर्व',
      searchPlaceholder: 'नोंदी शोधा...',
      viewDetails: 'तपशील पहा',
      close: 'बंद करा',
      backToHome: 'मुख्यपृष्ठावर परत जा',
      loading: 'अधिकृत नोंदी लोड होत आहेत...',
      notProvided: 'अद्याप दिलेले नाही',
      officeHours: 'कार्यालयीन वेळ',
      address: 'कार्यालयाचा पत्ता',
      phone: 'दूरध्वनी',
      email: 'अधिकृत ईमेल',
      lgdCode: 'LGD कोड',
      censusCode: 'जनगणना कोड',
      pinCode: 'पिन कोड',
      source: 'स्रोत',
      tenure: 'कार्यकाळ',
      seats: 'जागा',
      reservation: 'आरक्षण प्रवर्ग',
      department: 'विभाग',
      timing: 'कार्यालयीन वेळ',
      status: 'स्थिती',
      year: 'वर्ष',
      agency: 'कार्यान्वित यंत्रणा',
      category: 'वर्ग',
      beforePhoto: 'पूर्वी',
      afterPhoto: 'नंतर',
      previous: 'मागील',
      next: 'पुढील',
    },
    footer: {
      aboutCol: 'ग्रामपंचायत पोर्टल',
      linksCol: 'माहिती पृष्ठे',
      usefulLinks: 'उपयुक्त दुवे',
      contactCol: 'कार्यालय माहिती',
      ownedBy: 'मालकीची सामग्री',
      followUs: 'आमचे अनुसरण करा',
      socialLinkSoon: 'अधिकृत लिंक अद्याप जोडलेली नाही',
      backToTop: 'वर जा',
      disclaimer:
        'या पोर्टलवरील सर्व अधिकृत मजकूर, कागदपत्रे आणि छायाचित्रे संबंधित ग्रामपंचायत प्रशासनाद्वारे स्वतंत्रपणे व्यवस्थापित केली जातात.',
      projectIdLabel: 'प्रकल्प आयडी',
      rights: 'सर्व हक्क राखीव.',
    },
  },
} as const;
