import { STAY, formatMoney } from "@/lib/booking-config"
import type { Rates } from "@/lib/settings"

export interface TermsSection {
  id: string
  title: string
  body: string[]
}

/**
 * The three points a guest must actually take in before paying — surfaced as
 * tick-boxes in the booking flow, and repeated in full on /terms.
 */
export const ACKNOWLEDGEMENTS = [
  {
    id: "safety",
    label: "I understand that my safety, and my party's, is my own responsibility.",
    detail:
      "Murk Nature Resort sits on open mountain terrain with unfenced drops, streams, wildlife and weather that turns fast. The natural pool is up to 5.5 feet deep and unsupervised. There is no lifeguard, no night security patrol and no on-site medical facility. The nearest hospital is roughly an hour away over rough road.",
  },
  {
    id: "access",
    label: "I understand the access road is a mountain 4x4 track and getting here is on me.",
    detail:
      "The final stretch is a steep, rutted mountain track. A regular car, van or tuk-tuk will not make it, and we will not attempt to tow one that tries. Park in our parking area about 1 km below and walk up, arrive in a high-clearance 4x4, or book a 4x4 transfer — it is not included in the package price.",
  },
  {
    id: "expectations",
    label: "I understand this is a private, self-catered nature stay, not a hotel.",
    detail:
      "You get the whole bungalow to yourselves — real beds, attached bathrooms, a fully equipped kitchen, a natural spring-water pool and an extraordinary view. Food is not included: bring your own, or ask us to arrange a chef. There is no reception or room service. Expect insects, the odd power cut (generator power is available), patchy signal and the sounds of the forest at night.",
  },
] as const

export type AcknowledgementId = (typeof ACKNOWLEDGEMENTS)[number]["id"]

/** Built from the live rate card so the terms never quote a stale price. */
export function buildTermsSections(RATES: Rates): TermsSection[] {
  return [
  {
    id: "safety",
    title: "1. Safety is your own responsibility",
    body: [
      "Murk Nature Resort is a private hillside property in open mountain terrain. There are unfenced drops, uneven ground, streams that swell after rain, insects, snakes and other wildlife. Paths are unlit at night.",
      "You enter and stay at your own risk. We do not employ lifeguards, night security or medical staff, and there is no clinic on site — the nearest hospital is around an hour away over rough road.",
      "The natural swimming pool is up to 5.5 feet (about 1.7 m) deep at its deepest point, and there is no lifeguard. Swimming is entirely at your own risk: safety in and around the pool is your responsibility, including watching over children and anyone who cannot swim confidently.",
      "You are responsible for supervising everyone in your party at all times, and children must never be left unattended anywhere at the resort. Guests who are unwell, unsteady on their feet, pregnant, or who have mobility, cardiac or respiratory conditions should speak to us before booking.",
      "We strongly recommend you carry your own travel and medical insurance. To the fullest extent permitted by law, Murk Nature Resort accepts no liability for injury, illness, loss or damage to property arising from your stay, except where caused by our own negligence.",
    ],
  },
  {
    id: "access",
    title: "2. Getting here — mountain 4x4 road",
    body: [
      "The final approach to the resort is a steep, unsurfaced mountain track. It requires a high-clearance four-wheel-drive vehicle. Saloon cars, vans, minibuses and tuk-tuks cannot make the climb, and in wet weather even some 4x4s struggle.",
      "Arranging your own way up is your responsibility. You have three options:",
      "(a) Drive yourself in a genuine 4x4 — not a soft-roader or crossover;",
      "(b) Leave your vehicle in our separate parking area, about 1 km from the resort, and walk up — a real uphill walk, so pack light and allow daylight;",
      `(c) Book a 4x4 transfer for an additional ${formatMoney(RATES.transferPerVehicle)} per vehicle (up to ${RATES.transferSeatsPerVehicle} guests), arranged in advance as part of your booking. 4WD transport is not included in the package price.`,
      "If you arrive in an unsuitable vehicle without a pre-booked transfer, we cannot guarantee we can collect you, and we are not able to tow or recover vehicles. Recovery costs, damage to your vehicle and any resulting delay are yours to carry.",
    ],
  },
  {
    id: "expectations",
    title: "3. What this is — and what it isn't",
    body: [
      "Murk Nature Resort is a secluded private bungalow, booked by one party at a time: two bedrooms with attached bathrooms, a dormitory with a shared bathroom, a natural spring-water pool, a fully equipped kitchen with gas and cooking facilities, BBQ facilities and a campfire. A music player and karaoke mics are also available for your evenings.",
      "Food is not included in the package. Guests are welcome to bring their own food and cook it in the kitchen. A chef is available on request, arranged with us in advance.",
      "It is not a hotel and we do not want you to arrive expecting one. There is no reception, restaurant or room service. Power cuts can happen on the mountain; generator power is available when they do. Mobile signal is patchy and Wi-Fi is not guaranteed. Insects are part of the setting. Nights are loud with forest, and mornings start early with birds.",
      "Booking with us means you are choosing this deliberately. Disappointment that the experience is not a hotel is not grounds for a refund.",
    ],
  },
  {
    id: "booking",
    title: "4. Bookings and payment",
    body: [
      "All bookings are requests until we confirm them. Submitting the form places a provisional hold on your dates only.",
      `An advance payment of ${formatMoney(RATES.advance)} is required to confirm your reservation. The balance is paid on arrival.`,
      "The advance is paid by bank transfer. After booking you will receive our account details and a booking reference — use the reference as your payment reference, then upload a photo or PDF of the transfer slip through your booking page, or send it to us on WhatsApp.",
      "We check every receipt manually against our account. Your booking is confirmed only once we have verified the advance and marked it confirmed; you will see this on your booking page. Until then your dates are held, not reserved.",
      "If we cannot verify a transfer, or no receipt arrives before the hold expires, the dates are released and become available to other guests.",
      `The package price is ${formatMoney(RATES.perNight)} per night for up to ${RATES.includedGuests} guests${RATES.extraGuestPerNight > 0 ? `, plus ${formatMoney(RATES.extraGuestPerNight)} per additional guest per night` : ""}. The resort sleeps a maximum of ${STAY.maxGuests}. Food and 4WD transport are not included.`,
      "Bank charges on the transfer are payable by you — please send the full amount net of fees.",
    ],
  },
  {
    id: "changes",
    title: "5. Changes, cancellations and weather",
    body: [
      "To change or cancel a confirmed booking, contact us directly and as early as you can.",
      "The advance payment is non-refundable for cancellations made less than 7 days before the scheduled arrival date. If you cancel 7 days or more before arrival, we will refund it.",
      "The mountain road can become impassable in heavy rain, and landslides do occur in the region. If we judge access unsafe we may ask you to postpone; in that case we will move your booking to another date rather than refund it.",
      "We are not liable for costs arising from weather, road closures, transport failure or other events outside our control.",
    ],
  },
  {
    id: "conduct",
    title: "6. At the resort",
    body: [
      "Please respect the land, the forest and our neighbours. Take your litter with you, keep noise down after dark, and do not light fires anywhere other than the places we show you.",
      "No hunting, no cutting vegetation, and no removing plants or wildlife. Drones only with our prior agreement.",
      "We may ask guests to leave, without refund, for behaviour that endangers themselves, other guests, our staff or the property.",
    ],
  },
  {
    id: "privacy",
    title: "7. Your details",
    body: [
      "We keep the details you give us — name, email, phone, stay dates and your transfer receipt — only to process and confirm your booking and to contact you about your stay.",
      "Receipts are stored privately and are visible only to resort staff. We do not sell or share your details with third parties.",
    ],
  },

  ]
}

export const TERMS_LAST_UPDATED = "November 2026"
