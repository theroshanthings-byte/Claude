// Clinic facts used across the site. Change them here once.
export const C = {
  name: "Park-West Family Dentistry®", tagline: "smile.empowered",
  phone: "93843 54888", tel: "+919384354888", email: "parkwestcare@gmail.com",
  wa: "https://wa.me/919384354888?text=Hi%20Park-West%2C%20I%27d%20like%20to%20book%20a%20consultation",
  street: "54, Bharathi Park 7th Cross, next to ICICI Bank", area: "Saibaba Colony", city: "Coimbatore", state: "Tamil Nadu", pin: "641043",
  lat: 11.0200298, lng: 76.93965229999999,
  // Same as the clinic's Google Business Profile (23 December 2026), chosen by the owner. Every page, the schema and the booking hint read this.
  week: [
    ["Monday", [["09:00", "14:00"], ["17:00", "19:00"]]], ["Tuesday", [["09:00", "14:00"], ["17:00", "19:00"]]],
    ["Wednesday", [["09:00", "14:30"]]], ["Thursday", [["09:00", "14:30"], ["17:00", "19:00"]]],
    ["Friday", [["09:00", "14:30"], ["17:00", "18:30"]]], ["Saturday", [["09:00", "14:30"], ["17:00", "19:30"]]],
  ] as [string, [string, string][]][],
  days: "Monday to Saturday", closed: "Sunday closed",
  map: "https://www.google.com/maps/search/?api=1&query=Park%20West%20Dental%2C%2054%20Bharathi%20Park%207th%20Cross%2C%20Saibaba%20Colony%2C%20Coimbatore%20641043",
  embed: "https://www.google.com/maps?q=11.0200298,76.9396523&z=17&output=embed",
  ig: "https://www.instagram.com/parkwestcbe/", fb: "https://www.facebook.com/855551691144605/",
  // Read from the clinic's Google Business Profile on the date below. Update all of it together.
  google: {
    rating: 4.9, count: 348, stars: [327, 17, 2, 0, 2], asOf: "22 December 2026",
    url: "https://www.google.com/maps?cid=1708052232978148858", write: "https://search.google.com/local/writereview?placeid=ChIJz-lMvt1YqDsR-q15zHQ4tBc",
    topics: [["Root canal treatment", 25, "/root-canal-treatment"], ["Tooth extraction", 16, "/guides/root-canal-or-extraction"], ["Wisdom tooth removal", 8, "/wisdom-tooth-removal"], ["Clear explanation of treatment", 4, "/first-visit"], ["Laser treatment", 3, "/laser-gum-surgery"]] as [string, number, string][],
  },
  dr: "Dr. Abhishek John Samuel", drDeg: "BDS, MDS (Conservative Dentistry & Endodontics)", drReg: "13697",
};
export const waFor = (t: string) => `https://wa.me/919384354888?text=${encodeURIComponent(`Hi Park-West, I'd like to ask about ${t}.`)}`;

const t12 = (t: string) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}`; };
const ap = (t: string) => (Number(t.slice(0, 2)) < 12 ? "AM" : "PM");
const span = ([a, b]: [string, string]) => (ap(a) === ap(b) ? `${t12(a)} to ${t12(b)} ${ap(b)}` : `${t12(a)} ${ap(a)} to ${t12(b)} ${ap(b)}`);
/** Opening hours for display. Neighbouring days with the same hours share a row. */
export const HOURS = C.week.reduce<{ days: string[]; spans: string[] }[]>((o, [d, w]) => {
  const spans = w.map(span), last = o.at(-1);
  last && last.spans.join() === spans.join() ? last.days.push(d) : o.push({ days: [d], spans }); return o;
}, []);
export const HOURS_TEXT = HOURS.map(r => `${r.days.join(" and ")}: ${r.spans.join(" and ")}`).join(". ") + ".";
