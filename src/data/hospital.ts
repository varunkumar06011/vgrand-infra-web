export type Fact = { label: string; value: string };
export type Point = { title: string; body: string };

/** Everything on /projects/v-grand-healthcare beyond the basic project record. Construction has not started yet. */
export const HOSPITAL = {
  name: 'V Grand Healthcare',
  town: 'Ongole',
  company: 'V Grand Healthcare Pvt Ltd',
  status: 'Coming soon',
  opening: 'Dussehra 2027',
  beds: '150',
  intro:
    'A 150-bed hospital coming up in Bhagyanagar, Ongole, planned to open at Dussehra 2027. Everyday and emergency care for families across Prakasam district, close to home.',
  /** concept renders made from the TL's details (150 beds); not the final architect's design */
  concepts: [
    { src: '/images/group/hospital/concept-front.webp', alt: "Artist's impression of V Grand Healthcare: a white ward block with a V Grand Healthcare sign above a two-storey OPD and emergency wing", w: 1600, h: 1000 },
    { src: '/images/group/hospital/concept-aerial.webp', alt: "Artist's impression from above, showing the hospital, entrance canopy, emergency bay, parking and trees", w: 1600, h: 1000 },
    { src: '/images/group/hospital/concept-entrance.webp', alt: "Artist's impression of the main entrance and OPD canopy", w: 1600, h: 1000 },
  ],
  address: ['Opp. Sai ITA Convention Hall, Near ACB Office', 'Bhagyanagar, Ongole, Andhra Pradesh'],
  phone: '+91 90301 43333',
  whatsapp: '919030143333',
  facts: [
    { label: 'Beds', value: '150' },
    { label: 'Opening', value: 'Dussehra 2027' },
    { label: 'Status', value: 'Construction starting soon' },
    { label: 'Location', value: 'Bhagyanagar, Ongole' },
  ] as Fact[],
  /** planned; to be confirmed as the hospital nears opening */
  specialities: [
    { name: 'General Medicine', te: 'జనరల్ మెడిసిన్' },
    { name: 'General Surgery', te: 'జనరల్ సర్జరీ' },
    { name: 'Obstetrics & Gynaecology', te: 'ప్రసూతి & స్త్రీ వైద్యం' },
    { name: 'Paediatrics', te: 'పిల్లల వైద్యం' },
    { name: 'Orthopaedics', te: 'ఎముకల వైద్యం' },
    { name: 'ENT', te: 'చెవి, ముక్కు, గొంతు' },
    { name: 'Ophthalmology', te: 'కంటి వైద్యం' },
    { name: 'Dermatology', te: 'చర్మ వైద్యం' },
    { name: 'Dental', te: 'దంత వైద్యం' },
    { name: '24×7 Emergency', te: 'అత్యవసర వైద్యం' },
  ],
  points: [
    { title: 'Built by V Grand', body: 'Designed and built by the team behind V Grand Infra homes, with the same care for quality construction.' },
    { title: 'Care close to home', body: 'Good everyday and emergency care in Ongole itself, so families do not have to travel to bigger cities.' },
    { title: 'For the whole family', body: 'From check-ups and childbirth to surgery and fractures, the main specialities a family needs under one roof.' },
  ] as Point[],
  /** where the build is; update as work moves on */
  progress: [
    { step: 'Design and planning', done: false, now: true },
    { step: 'Construction', done: false, now: false },
    { step: 'Interiors and equipment', done: false, now: false },
    { step: 'Opening: Dussehra 2027', done: false, now: false },
  ],
};
