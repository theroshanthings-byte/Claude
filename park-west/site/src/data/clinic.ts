// Clinic facts used across the site. Change them here once.
export const C = {
  name: "Park-West Family Dentistry®", tagline: "smile.empowered",
  phone: "93843 54888", tel: "+919384354888", email: "parkwestcare@gmail.com",
  wa: "https://wa.me/919384354888?text=Hi%20Park-West%2C%20I%27d%20like%20to%20book%20a%20consultation",
  street: "54, Bharathi Park 7th Cross, next to ICICI Bank", area: "Saibaba Colony", city: "Coimbatore", state: "Tamil Nadu", pin: "641043",
  lat: 11.0200298, lng: 76.93965229999999,
  // TO CONFIRM WITH CLINIC: directories disagree. These are the hours in the brief.
  hours: [["Morning", "9:30 AM to 1:30 PM"], ["Evening", "4:30 PM to 7:30 PM"]] as [string, string][],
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
