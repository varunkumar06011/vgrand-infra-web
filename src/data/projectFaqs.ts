export type Faq = { q: string; a: string };

/**
 * Questions buyers ask about a specific project. Every answer comes from the project's own
 * details (price, handover, RERA, specs); change those in src/data/projects.ts, not here, and
 * update the answer when they change.
 */
export const PROJECT_FAQS: Record<string, Faq[]> = {
  'elite-homes': [
    { q: 'What is the price of a flat in Elite Homes?', a: 'A 3 BHK of 1,771 sq.ft is ₹76 Lakhs, all inclusive: registration and end-to-end. You can work out the monthly instalment on the EMI calculator.' },
    { q: 'When will I get possession?', a: 'Handover is planned for December 2026. See the construction updates on this page for the latest progress on site.' },
    { q: 'Is Elite Homes RERA registered?', a: 'Yes. The RERA registration number is P08440065656. All approvals are listed on the Approvals page.' },
    { q: 'Which facings are available?', a: 'Both East and West facing 3 BHKs. The floor plan above shows the room sizes of each, and the 3D walkthrough lets you walk through both.' },
    { q: 'How many flats are there?', a: '60 apartments across 5 floors, with a lift of 6 passenger capacity and generator backup for the lift, borewell and common lighting.' },
    { q: 'Where exactly is it?', a: 'On Koppolu Road near Dreams School in Ongole, next to the NH-16 Chennai to Vijayawada highway. It is the first gated community in Koppolu.' },
    { q: 'How can I see the flat before booking?', a: 'Book a site visit and our team will walk you through the site. You can also take the 3D walkthrough from your phone first.' },
  ],
  'v-grand-tripura': [
    { q: 'What is the price of a flat in Tripura?', a: 'A 2 BHK of 1,198 sq.ft is ₹36 Lakhs per unit. You can work out the monthly instalment on the EMI calculator.' },
    { q: 'When will I get possession?', a: 'Handover is planned in 8 months. See the construction updates on this page for progress on site.' },
    { q: 'Is Tripura approved?', a: 'Tripura is OMC approved. Approval details are on the Approvals page.' },
    { q: 'Where is it?', a: 'In Koppolu, Ongole, close to schools, hospitals and the NH-16 highway.' },
    { q: 'How can I see the flat before booking?', a: 'Book a site visit and our team will walk you through the site.' },
  ],
  'v-grand-healthcare': [
    { q: 'What is V Grand Healthcare?', a: 'A 150-bed hospital planned at Bhagyanagar, Ongole, by V Grand Healthcare Pvt Ltd, to bring quality healthcare closer to families in Prakasam district.' },
    { q: 'Is the hospital open?', a: 'Not yet. Construction has not started and the images on this page are artist\'s impressions. The final design may differ.' },
    { q: 'How do I get an update when it opens?', a: 'Message us on WhatsApp and we will let you know.' },
  ],
};
