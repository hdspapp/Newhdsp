import React, { useState, useEffect, useRef } from 'react';
import {
  Star,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  MessageCircle,
  Users,
  ChevronLeft,
  ChevronRight,
  Info
} from 'lucide-react';

export interface Testimonial {
  id: string;
  language: 'English' | 'Roman English';
  clientName: string;
  initials: string;
  avatarBg: string;
  area: string;
  zone: 'dha-clifton' | 'gulshan-jauhar' | 'pechs-malir' | 'bahria-nazimabad';
  serviceHired: string;
  rating: number;
  placeholderTag: string;
  quoteHighlight: string;
  reviewText: string;
  verificationBadges: string[];
}

// Sample demonstration cards with placeholder names and varied ratings (50% English, 50% Roman English).
// Genuine client reviews and ratings are added only after obtaining real customer permission.
const TESTIMONIALS_DATA: Testimonial[] = [
  {
    id: 't1',
    language: 'English',
    clientName: 'Mrs. Ayesha Tariq',
    initials: 'AT',
    avatarBg: 'bg-emerald-700 text-white',
    area: 'DHA Phase 6, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'House Maid (Masi) & Cook',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Excellent service and professional team with transparent verification.',
    reviewText:
      'Excellent service and professional recruitment team. Having NADRA CNIC verification, police clearance, and 3 local guarantors provided complete peace of mind for our family. Highly recommended for homeowners in DHA Karachi!',
    verificationBadges: ['NADRA Verified', 'Police Cleared', '3 Local Guarantors'],
  },
  {
    id: 't2',
    language: 'Roman English',
    clientName: 'Syed Farhan Raza',
    initials: 'FR',
    avatarBg: 'bg-slate-800 text-emerald-300',
    area: 'Clifton Block 4, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Patient Attendant & Home Nurse',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Bohat achi service hai, mujhe inka kaam aur staff bohat pasand aya.',
    reviewText:
      'Bohat achi service hai, mujhe inka kaam aur verification process bohat pasand aya. Patient attendant bohat respectful aur trained mila. Karachi mein reliable nursing aur care staff ke liye behtareen option hai.',
    verificationBadges: ['Hospital Trained', 'Police Cleared', '24h Dispatch'],
  },
  {
    id: 't3',
    language: 'English',
    clientName: 'Mrs. Naila Siddiqui',
    initials: 'NS',
    avatarBg: 'bg-teal-800 text-white',
    area: 'PECHS Block 2, Karachi',
    zone: 'pechs-malir',
    serviceHired: 'Babysitter & Infant Nanny (Aya)',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Very satisfied with the quality and smooth overall experience.',
    reviewText:
      'Very satisfied with the verification quality and overall hiring experience. The coordination team shared clear profiles, arranged a timely interview, and explained the replacement policy transparently.',
    verificationBadges: ['Daycare Trained', 'NADRA Checked', 'Replacement Warranty'],
  },
  {
    id: 't4',
    language: 'Roman English',
    clientName: 'Tariq Mahmood',
    initials: 'TM',
    avatarBg: 'bg-emerald-800 text-amber-300',
    area: 'Malir Cantt / Askari, Karachi',
    zone: 'pechs-malir',
    serviceHired: 'Family Driver & Helper',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Inki team bohat professional hai aur service bhi zabardast hai.',
    reviewText:
      'Inki team bohat professional hai aur service bhi zabardast hai. Driver ki license checking, CNIC aur police clearance file time par mil gayi. Cantt area mein entry documentation mein bhi asani rahi.',
    verificationBadges: ['Police Verified', 'Cantt Pass Ready', '3 Guarantors'],
  },
  {
    id: 't5',
    language: 'English',
    clientName: 'Imran Hashmi',
    initials: 'IH',
    avatarBg: 'bg-slate-900 text-emerald-400',
    area: 'DHA Phase 8, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Family & Executive Driver',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Great customer support and a smooth placement experience.',
    reviewText:
      'Great customer support and a smooth experience from initial WhatsApp inquiry to candidate interview. Having verified driving credentials and 3 registered guarantors makes family commutes stress-free.',
    verificationBadges: ['License Verified', 'NADRA Biometrics', 'Clean Record'],
  },
  {
    id: 't6',
    language: 'Roman English',
    clientName: 'Huma Salman Abbasi',
    initials: 'HA',
    avatarBg: 'bg-emerald-900 text-white',
    area: 'Gulshan-e-Iqbal, Karachi',
    zone: 'gulshan-jauhar',
    serviceHired: 'Full-Time House Maid (Masi)',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Price bhi reasonable hai aur kaam ki quality bhi excellent hai.',
    reviewText:
      'Price bhi reasonable hai aur kaam ki quality bhi excellent hai. Gulshan mein verified aur honest masi dhoondna mushkil hota hai, lekin HDSP ke zariye clean agreement ke sath acha staff mila.',
    verificationBadges: ['Police Verified', 'Formal Agreement', '3 Guarantors'],
  },
  {
    id: 't7',
    language: 'English',
    clientName: 'Kashif Qureshi',
    initials: 'KQ',
    avatarBg: 'bg-teal-900 text-emerald-200',
    area: 'Bahria Town Karachi',
    zone: 'bahria-nazimabad',
    serviceHired: 'Live-In Home Cook (Bawarchi)',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Amazing service with clear salary guidance and hygienic staff.',
    reviewText:
      'Amazing service with affordable market salary guidance. Definitely recommended! Finding vetted live-in kitchen staff willing to work in Bahria Town Karachi was handled efficiently.',
    verificationBadges: ['Hygiene Checked', '3 Local Guarantors', 'Bahria Dispatch'],
  },
  {
    id: 't8',
    language: 'Roman English',
    clientName: 'Mrs. Samina Zubair',
    initials: 'SZ',
    avatarBg: 'bg-slate-700 text-teal-300',
    area: 'North Nazimabad, Karachi',
    zone: 'bahria-nazimabad',
    serviceHired: 'Elderly Caregiver / Attendant',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Main inki elderly care service se bohat satisfied hoon.',
    reviewText:
      'Main inki service se bohat satisfied hoon. Buzurgon ki dekh bhal ke liye gentle aur responsible attendant chahiye tha, aur HDSP team ne WhatsApp par verified CVs jaldi share kiye.',
    verificationBadges: ['Vitals Trained', 'Police Cleared', 'Replacement Cover'],
  },
  {
    id: 't9',
    language: 'English',
    clientName: 'Bilal Ahmed Sheikh',
    initials: 'BS',
    avatarBg: 'bg-emerald-950 text-emerald-300',
    area: 'DHA Phase 5, Karachi',
    zone: 'dha-clifton',
    serviceHired: '24/7 Cook & Maid Placement',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Organized legal dossier and polite coordination staff.',
    reviewText:
      'Very clean documentation process with CNIC records and guarantor files provided upfront. Visiting the Defence Mall DHA Phase 1 office made interviewing candidates convenient and transparent.',
    verificationBadges: ['Office Interview', '3 Local Guarantors', 'NADRA Verified'],
  },
  {
    id: 't10',
    language: 'Roman English',
    clientName: 'Zeeshan Merchant',
    initials: 'ZM',
    avatarBg: 'bg-blue-900 text-white',
    area: 'Clifton Block 2, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Infant Nanny & Aya',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Mera experience bohat acha raha, bachon ki aya bohat achi mili!',
    reviewText:
      'Mera experience bohat acha raha, highly recommended! Bachon ki safety aur safai ka khas khayal rakhne wali aya mil gayi aur replacement warranty se dil ko itminan raha.',
    verificationBadges: ['Infant Care Checked', 'Police Verified', 'Medical Cleared'],
  },
  {
    id: 't11',
    language: 'English',
    clientName: 'Asim Javed',
    initials: 'AJ',
    avatarBg: 'bg-slate-800 text-teal-300',
    area: 'Gulistan-e-Jauhar, Karachi',
    zone: 'gulshan-jauhar',
    serviceHired: 'Day Shift Maid & Cleaner',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Reliable agency alternative to unverified street referrals.',
    reviewText:
      'Having a formal placement agreement and replacement guarantee removes the uncertainty of informal hiring. The coordinator responded promptly and matched candidates suited to our household schedule.',
    verificationBadges: ['Sindh Police Checked', 'NADRA Biometrics', 'Formal Contract'],
  },
  {
    id: 't12',
    language: 'Roman English',
    clientName: 'Begum Razia Sultana',
    initials: 'RS',
    avatarBg: 'bg-emerald-800 text-white',
    area: 'Bath Island, Clifton, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Female Patient Caregiver',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Mareez ki dekh bhal ke liye trained aur mehnati staff mila.',
    reviewText:
      'Bohat cooperative staff hai. Ghar par mareez ki care, medicines aur mobility mein madad ke liye female attendant ki zaroorat thi jo time par arrange ho gayi.',
    verificationBadges: ['Patient Care Trained', 'Guarantors Verified', 'Police Cleared'],
  },
  {
    id: 't13',
    language: 'English',
    clientName: 'Fawad Mukhtar',
    initials: 'FM',
    avatarBg: 'bg-slate-900 text-amber-300',
    area: 'DHA Phase 2 Ext, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Licensed Family Driver',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Clear driving license checks and courteous chauffeur etiquette.',
    reviewText:
      'We appreciated that HDSP verified the driving license, traffic history, and local Karachi guarantors before introducing the candidate for our daily school and office commute.',
    verificationBadges: ['License Checked', 'NADRA Verified', '3 Guarantors'],
  },
  {
    id: 't14',
    language: 'Roman English',
    clientName: 'Mrs. Sarah Khattak',
    initials: 'SK',
    avatarBg: 'bg-teal-700 text-white',
    area: 'PECHS Block 6, Karachi',
    zone: 'pechs-malir',
    serviceHired: 'Newborn Baby Care Aya',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Safai aur hygiene ka standard bohat acha hai, zaroor try karein.',
    reviewText:
      'Newborn baby ki care aur bottle sterilization ke liye experienced aya chahiye thi. HDSP ne medical aur police verification ke sath behtareen profiles bheje.',
    verificationBadges: ['Hygiene Vetted', 'Police Record Checked', 'NADRA Verified'],
  },
  {
    id: 't15',
    language: 'English',
    clientName: 'Rehan Munir',
    initials: 'RM',
    avatarBg: 'bg-slate-950 text-emerald-400',
    area: 'Askari 5, Malir Cantt',
    zone: 'pechs-malir',
    serviceHired: 'Executive Driver & Helper',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Prepared CNIC and police dossiers suited for gated societies.',
    reviewText:
      'Smooth coordination for Cantonment security pass requirements. Having complete CNIC copies and signed guarantor paperwork ready saved us days of follow-up.',
    verificationBadges: ['License Checked', 'NADRA Biometrics', 'Security File'],
  },
  {
    id: 't16',
    language: 'Roman English',
    clientName: 'Farzana Tariq Lari',
    initials: 'FL',
    avatarBg: 'bg-emerald-900 text-amber-200',
    area: 'KDA Scheme 1, Karachi',
    zone: 'pechs-malir',
    serviceHired: 'Full-Time Domestic Helper',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: '24 se 48 ghante mein interview arrange ho gaya, bohat tez service.',
    reviewText:
      'Hamari requirement share karne ke baad bohat jaldi verified candidates ke interviews arrange ho gaye. Price bhi market ke mutabiq affordable aur clear thi.',
    verificationBadges: ['Police Cleared', '3 Local Guarantors', 'Fast Dispatch'],
  },
  {
    id: 't17',
    language: 'English',
    clientName: 'Naveed Chughtai',
    initials: 'NC',
    avatarBg: 'bg-slate-800 text-white',
    area: 'North Nazimabad Block B',
    zone: 'bahria-nazimabad',
    serviceHired: 'Full-Time House Maid (Masi)',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Trustworthy verification with 3 registered local guarantors.',
    reviewText:
      'Security is every family’s priority. Receiving original CNIC verification details and three local guarantor contacts gave our household complete confidence.',
    verificationBadges: ['NADRA Biometric Checked', 'Police Verified', '3 Guarantors'],
  },
  {
    id: 't18',
    language: 'Roman English',
    clientName: 'Kamran Siddique',
    initials: 'KS',
    avatarBg: 'bg-teal-950 text-emerald-300',
    area: 'DHA Phase 7 Ext, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Male Elderly Care Companion',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Walid sahab ki care aur walking support ke liye behtareen staff.',
    reviewText:
      'Main overseas rehta hoon aur Karachi mein walid sahab ke liye WhatsApp par HDSP se attendant book kiya. Regular updates aur respectful behavior se bohat itminan mila.',
    verificationBadges: ['Elderly Care', 'Police Cleared', 'Overseas Booking'],
  },
  {
    id: 't19',
    language: 'English',
    clientName: 'Shazia Owais Lakhani',
    initials: 'OL',
    avatarBg: 'bg-emerald-700 text-white',
    area: 'Old Clifton, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Pakistani & Continental Cook',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Trial cooking option helped us choose the right chef confidently.',
    reviewText:
      'We appreciated being able to schedule a trial cooking session before finalizing placement. Kitchen organization and food hygiene met our family expectations.',
    verificationBadges: ['Trial Cooking', 'Kitchen Hygiene', 'Guarantors Verified'],
  },
  {
    id: 't20',
    language: 'Roman English',
    clientName: 'Atif Memon',
    initials: 'AM',
    avatarBg: 'bg-slate-700 text-emerald-300',
    area: 'Federal B Area, Karachi',
    zone: 'bahria-nazimabad',
    serviceHired: 'House Maid & Laundry Helper',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Joint family ke ghar ki safai aur kapron ka kaam asan ho gaya.',
    reviewText:
      'Hamare bare ghar ki safai, dusting aur laundry ke liye mehnati masi chahiye thi. HDSP ki team ne acha match bheja aur rates bhi munasib rakhe.',
    verificationBadges: ['Police Verified', 'Local Address', 'Signed Affidavit'],
  },
  {
    id: 't21',
    language: 'English',
    clientName: 'Mahnoor Daniyal Alavi',
    initials: 'DA',
    avatarBg: 'bg-emerald-800 text-white',
    area: 'DHA Phase 4, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Day Shift Babysitter',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Attentive child supervision while parents work full-time.',
    reviewText:
      'Very polite customer service and helpful candidate screening. Our requirement for a daytime babysitter in DHA Phase 4 was fulfilled smoothly.',
    verificationBadges: ['Child Safety Vetted', 'NADRA Verified', 'Day Shift'],
  },
  {
    id: 't22',
    language: 'Roman English',
    clientName: 'Haroon Rasheed',
    initials: 'HR',
    avatarBg: 'bg-blue-950 text-white',
    area: 'Scheme 33, Karachi',
    zone: 'bahria-nazimabad',
    serviceHired: '24/7 Senior Patient Care',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Scheme 33 mein bhi verified live-in patient attendant mil gaya.',
    reviewText:
      'Scheme 33 mein 24 ghante rehne wala trained patient attendant milna mushkil tha, lekin HDSP ne 48 ghante ke andar interview karwa diya. Bohat shukriya!',
    verificationBadges: ['24/7 Care', '3 Guarantors', 'Police Verified'],
  },
  {
    id: 't23',
    language: 'English',
    clientName: 'Mrs. Tehmina Durrani',
    initials: 'TD',
    avatarBg: 'bg-teal-900 text-emerald-300',
    area: 'DHA Phase 1 (Defence Mall)',
    zone: 'dha-clifton',
    serviceHired: 'Deep Housekeeping Helper',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Convenient Defence Mall office for face-to-face staff selection.',
    reviewText:
      'Being able to walk into their Defence Mall DHA Phase 1 office and review candidate paperwork personally sets HDSP apart from informal middlemen.',
    verificationBadges: ['Deep Cleaning', 'NADRA Biometrics', 'DHA Phase 1'],
  },
  {
    id: 't24',
    language: 'Roman English',
    clientName: 'Adnan Wahid',
    initials: 'AW',
    avatarBg: 'bg-slate-900 text-white',
    area: 'Clifton Block 8, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Office Boy & Tea Server',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Office ke liye punctual aur tameezdar office boy mila.',
    reviewText:
      'Hamare Clifton office mein chai, safai aur bank errands ke liye verified office boy ki zaroorat thi. HDSP ne clean record wala smart candidate provide kiya.',
    verificationBadges: ['Corporate Office', 'Police Cleared', '3 Guarantors'],
  },
  {
    id: 't25',
    language: 'English',
    clientName: 'Saira Murtaza Hashwani',
    initials: 'SH',
    avatarBg: 'bg-emerald-950 text-amber-300',
    area: 'DHA Phase 5, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Live-In Maid & Breakfast Helper',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Transparent salary expectations with zero hidden surprises.',
    reviewText:
      'HDSP explained monthly salary ranges, off-day terms, and replacement coverage upfront. Great professional communication throughout the hiring process.',
    verificationBadges: ['Transparent Terms', 'Police Verified', 'Guarantor Bond'],
  },
  {
    id: 't26',
    language: 'Roman English',
    clientName: 'Mrs. Afshan Junaid',
    initials: 'AJ',
    avatarBg: 'bg-slate-800 text-teal-200',
    area: 'Gulshan Block 7, Karachi',
    zone: 'gulshan-jauhar',
    serviceHired: 'Female Caregiver',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Customer support follow-up aur behavior bohat pasand aya.',
    reviewText:
      'Hiring ke baad bhi HDSP ke coordinator ne call kar ke feedback liya. Itni zimmedar domestic staffing service Karachi mein kam dekhne ko milti hai.',
    verificationBadges: ['Follow-Up Support', 'Police Checked', 'Replacement Warranty'],
  },
  {
    id: 't27',
    language: 'English',
    clientName: 'Umair Khalid',
    initials: 'UK',
    avatarBg: 'bg-emerald-900 text-white',
    area: 'Bahria Town Karachi',
    zone: 'bahria-nazimabad',
    serviceHired: 'Highway Family Driver',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Dependable driver vetting for daily Super Highway commutes.',
    reviewText:
      'We needed a calm, experienced driver for daily commutes between Bahria Town and the city center. The screening and verification checks were thorough.',
    verificationBadges: ['Highway Commute', 'Sindh License', 'NADRA Verified'],
  },
  {
    id: 't28',
    language: 'Roman English',
    clientName: 'Mrs. Rabia Basri',
    initials: 'RB',
    avatarBg: 'bg-teal-800 text-white',
    area: 'PECHS Block 3, Karachi',
    zone: 'pechs-malir',
    serviceHired: 'Night Shift Nanny',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Working parents ke liye raat ki shift mein bari asani ho gayi.',
    reviewText:
      'Doctors aur working parents ke liye reliable night aya milna bohat zaroori hota hai. HDSP ki verification aur prompt service se hamara masla hal ho gaya.',
    verificationBadges: ['Night Shift', 'Police Record Checked', 'NADRA Biometrics'],
  },
  {
    id: 't29',
    language: 'English',
    clientName: 'Waseem Baig',
    initials: 'WB',
    avatarBg: 'bg-slate-900 text-emerald-400',
    area: 'Gulistan-e-Jauhar, Karachi',
    zone: 'gulshan-jauhar',
    serviceHired: 'All-Rounder Domestic Maid',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Simple WhatsApp booking and well-vetted candidate options.',
    reviewText:
      'Reaching out on 0303 0230847 via WhatsApp made shortlisting quick and effortless. Great overall quality and trustworthy screening.',
    verificationBadges: ['WhatsApp Booking', '3 Guarantors', 'Police Cleared'],
  },
  {
    id: 't30',
    language: 'Roman English',
    clientName: 'Khurram Parvez',
    initials: 'KP',
    avatarBg: 'bg-emerald-950 text-white',
    area: 'DHA Phase 6, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Head Cook & Housekeeper',
    rating: 4,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Ghar ke khane ka zaiqa aur kitchen ki safai dono top class.',
    reviewText:
      'Pakistani aur Continental dishes banane wala experienced bawarchi aur housekeeping staff aik hi jagah se mil gaya. Definitely recommended for DHA families!',
    verificationBadges: ['Bawarchi & Maid', 'Police Checked', '3 Guarantors'],
  },
  {
    id: 't31',
    language: 'English',
    clientName: 'Begum Parveen Akhtar',
    initials: 'PA',
    avatarBg: 'bg-teal-900 text-amber-200',
    area: 'North Nazimabad Block L',
    zone: 'bahria-nazimabad',
    serviceHired: 'Senior Vitals Caregiver',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Helpful coordination for families arranging care from abroad.',
    reviewText:
      'WhatsApp video interviews allowed our family abroad to screen and speak with the elderly care attendant before placement in Karachi.',
    verificationBadges: ['Video Interview', 'Police Cleared', 'Overseas Coordination'],
  },
  {
    id: 't32',
    language: 'Roman English',
    clientName: 'Daniyal & Maria Sethi',
    initials: 'MS',
    avatarBg: 'bg-slate-800 text-white',
    area: 'Clifton Block 5, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Full-Time House Maid',
    rating: 5,
    placeholderTag: 'Sample Placeholder',
    quoteHighlight: 'Karachi mein verified domestic staff ke liye qabil-e-aitamad idara.',
    reviewText:
      'Karachi mein verified domestic staff hasil karne ka behtareen tareeqa HDSP hai. Safai, kapron ki press aur ghar ki dekh bhal mein bohat madad mili.',
    verificationBadges: ['NADRA Checked', 'Police Cleared', '3 Local Guarantors'],
  },
];

interface TestimonialsSectionProps {
  onBookStaff: () => void;
  phoneIntl?: string;
  phoneDisplay?: string;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  onBookStaff,
  phoneIntl = '923030230847',
  phoneDisplay = '0303 0230847',
}) => {
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filtered testimonials
  const filteredTestimonials =
    selectedZone === 'all'
      ? TESTIMONIALS_DATA
      : TESTIMONIALS_DATA.filter((t) => t.zone === selectedZone);

  // Responsive calculation for slider
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1); // Mobile: 1 card
      } else if (window.innerWidth < 1024) {
        setVisibleCount(2); // Tablet: 2 cards
      } else {
        setVisibleCount(3); // Desktop: 3 cards
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Reset index when filter changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [selectedZone]);

  const maxIndex = Math.max(0, filteredTestimonials.length - visibleCount);

  // Auto-play timer (pause on hover only, no manual pause button UI)
  const isHoveredRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!isHoveredRef.current && maxIndex > 0) {
        setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
      }
    }, 4500);

    return () => clearInterval(timer);
  }, [maxIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  return (
    <section className="py-16 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-t border-b border-slate-200 relative overflow-hidden">
      {/* Background soft ambient accents */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-900 border border-emerald-300/60 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-2xs mb-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>Karachi Client Feedback</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Hamare Customers Kya Kehte Hain?
          </h2>

          <p className="text-xs sm:text-sm text-emerald-800 font-semibold mt-1.5 urdu-font">
            کراچی کے باوقار خاندانوں کا قابلِ اعتماد اور مصدقہ گھریلو عملہ
          </p>

          <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
            Feedback across DHA, Clifton, PECHS, Gulshan, Malir Cantt &amp; Bahria Town Karachi for police-cleared, background-verified domestic staff.
          </p>

          {/* Transparent Authenticity Disclaimer */}
          <div className="mt-4 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-950 rounded-xl px-4 py-2 text-[11px] sm:text-xs font-medium text-left">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Sample Review Placeholders (For Demonstration Only):</strong> Genuine customer reviews and ratings are added here only after obtaining real client permission.
            </span>
          </div>
        </div>

        {/* Karachi Area Filter Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          <button
            onClick={() => setSelectedZone('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              selectedZone === 'all'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span>All Karachi Zones ({TESTIMONIALS_DATA.length})</span>
          </button>

          <button
            onClick={() => setSelectedZone('dha-clifton')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              selectedZone === 'dha-clifton'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span>DHA &amp; Clifton ({TESTIMONIALS_DATA.filter((t) => t.zone === 'dha-clifton').length})</span>
          </button>

          <button
            onClick={() => setSelectedZone('gulshan-jauhar')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              selectedZone === 'gulshan-jauhar'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span>Gulshan &amp; Jauhar ({TESTIMONIALS_DATA.filter((t) => t.zone === 'gulshan-jauhar').length})</span>
          </button>

          <button
            onClick={() => setSelectedZone('pechs-malir')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              selectedZone === 'pechs-malir'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span>PECHS, KDA &amp; Malir Cantt ({TESTIMONIALS_DATA.filter((t) => t.zone === 'pechs-malir').length})</span>
          </button>

          <button
            onClick={() => setSelectedZone('bahria-nazimabad')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              selectedZone === 'bahria-nazimabad'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span>Bahria, Nazimabad &amp; FB Area ({TESTIMONIALS_DATA.filter((t) => t.zone === 'bahria-nazimabad').length})</span>
          </button>
        </div>

        {/* Carousel Header Bar with Navigation Arrows (No pause button) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6 bg-slate-100/80 p-3.5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider bg-white px-3 py-1 rounded-full shadow-2xs border border-slate-200">
              {filteredTestimonials.length} Client Reviews in this View
            </span>
            <span className="text-xs text-slate-500 hidden md:inline">
              Hover over any card to pause slider
            </span>
          </div>

          {/* Slider Arrows & Counter */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              title="Previous reviews"
              className="p-2 text-slate-700 hover:text-emerald-900 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-2xs transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <span className="text-xs font-bold text-slate-700 px-2 min-w-[70px] text-center font-mono">
              {currentIndex + 1}–{Math.min(currentIndex + visibleCount, filteredTestimonials.length)} / {filteredTestimonials.length}
            </span>

            <button
              onClick={handleNext}
              title="Next reviews"
              className="p-2 text-slate-700 hover:text-emerald-900 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-2xs transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Testimonials Slider Track Container */}
        <div
          className="overflow-hidden rounded-2xl py-2"
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
          }}
          ref={containerRef}
        >
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${currentIndex * (100 / visibleCount)}%)`,
            }}
          >
            {filteredTestimonials.map((t) => (
              <div
                key={t.id}
                className="shrink-0 px-2.5"
                style={{ width: `${100 / visibleCount}%` }}
              >
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between h-full group hover:border-emerald-500/50 relative">
                  {/* Top Accent Line */}
                  <div className="absolute top-0 left-6 right-6 h-1 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-t-full opacity-80" />

                  <div>
                    {/* Header: Avatar, Client Name, Area & Rating Stars */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center font-extrabold text-sm shadow-inner shrink-0 relative ${t.avatarBg}`}
                        >
                          {t.initials}
                          <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow-xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                          </span>
                        </div>

                        <div>
                          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight group-hover:text-emerald-900 transition">
                            {t.clientName}
                          </h3>
                          <div className="flex items-center gap-1 text-slate-500 text-xs mt-0.5">
                            <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span className="font-medium text-emerald-950">{t.area}</span>
                          </div>
                        </div>
                      </div>

                      {/* Varied Rating Stars */}
                      <div
                        title={`${t.rating} out of 5 stars`}
                        className="flex items-center gap-1 shrink-0 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200/60"
                      >
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < t.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-slate-200 text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] font-bold text-amber-900 ml-0.5">
                          {t.rating}.0
                        </span>
                      </div>
                    </div>

                    {/* Service Hired Badge */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100">
                      <span className="text-[11px] font-bold text-emerald-900 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/80">
                        {t.serviceHired}
                      </span>
                    </div>

                    {/* Quote Highlight Box */}
                    <div className="bg-slate-50/80 rounded-xl p-3 border-l-3 border-emerald-600 mb-3.5">
                      <p className="text-xs font-semibold text-slate-800 italic leading-snug">
                        &ldquo;{t.quoteHighlight}&rdquo;
                      </p>
                    </div>

                    {/* Full Review Text */}
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-4 group-hover:line-clamp-none transition-all">
                      {t.reviewText}
                    </p>
                  </div>

                  {/* Bottom Tags */}
                  <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {t.verificationBadges.map((badge, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md"
                      >
                        <ShieldCheck className="w-2.5 h-2.5 text-emerald-600" />
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carousel Pagination Dots */}
        {maxIndex > 0 && (
          <div className="flex items-center justify-center gap-1.5 mt-6 mb-10 overflow-x-auto max-w-full py-1">
            {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                title={`Slide to review ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  currentIndex === idx
                    ? 'w-7 bg-emerald-700'
                    : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}

        {/* Bottom Trust Action Bar */}
        <div className="bg-white border border-emerald-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 hidden sm:flex">
              <Users className="w-6 h-6 text-emerald-700" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                Mazeed Maloomat Ya Verified Staff Booking Ke Liye Rabta Karein
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                24 se 48 ghante mein NADRA verified aur police-cleared candidates ke CVs WhatsApp par hasil karein.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              onClick={onBookStaff}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-xs transition cursor-pointer"
            >
              <span>Abhi Staff Book Karein</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={`https://wa.me/${phoneIntl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-900 hover:bg-slate-800 text-emerald-300 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 border border-slate-700 transition"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400 animate-icon-wiggle" />
              <span>WhatsApp: {phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
