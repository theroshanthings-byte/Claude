import json,re,sys,html
from datetime import datetime,timezone
S="/tmp/claude-0/s/671099529179/scratchpad"
B={"d1":"d50b1be9531637304186afb02a8ab42a","d2":"32f4984f05cd2844072ee9f8ad6c4150","d3":"91faf10c7fd013fba3ea2760adcf40a3","d4":"4a671ca0c20d6408b472f90b98b61f7b","d5":"499c863897bc690670200ab9447dfc76","lockup_color":"b343a86fbd78f07fa4b9f4c2c26b92b9","full_dark":"1cbd26c4b2101b704ae04a12aaff7160"}
u=lambda k:"/_blob/"+B[k]
INK,DEEP,TEAL,PRI,WALL,MIST,WARM,LINE,MUTE="#0B2220","#163E3B","#2E7A75","#479B96","#C4E1E3","#EAF4F3","#F8F6F2","#D5E3E1","#47605D"
WA="https://wa.me/919384354888?text=Hi%20Park-West%2C%20I%27d%20like%20to%20book%20a%20consultation"
MAPS="https://maps.google.com/?q=54%2C%20Bharathi%20Park%207th%20Cross%2C%20Saibaba%20Colony%2C%20Coimbatore%20641043"
M=False
F=dict(home="Main",tr="Treatments",im="Implants",doc="Doctors",ab="About",co="Contact")
def L(k): return ("m" if M else "")+(F[k] if not(M and k=="home") else "Home")+".dc.html"
def ic(p,s=20,c="currentColor"): return f'<svg aria-hidden="true" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex:none">{p}</svg>'
PHONE='<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2"></path>'
CAL='<rect x="4" y="5" width="16" height="16" rx="2"></rect><path d="M16 3v4M8 3v4M4 11h16"></path>'
ARR='<path d="M5 12h14M13 6l6 6-6 6"></path>'
MENU='<path d="M4 7h16M4 12h16M4 17h16"></path>'
def wa(s=20): return f'<svg aria-hidden="true" width="{s}" height="{s}" viewBox="0 0 24 24" fill="currentColor" style="flex:none"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"></path></svg>'
def btn(t,href,k="p",icon="",w=""):
    st={"p":f"background:{TEAL};color:#fff","o":f"background:transparent;color:{INK};box-shadow:inset 0 0 0 1.5px {TEAL}","l":f"background:#A8F0E8;color:{INK}","ol":"background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px #7FE0D6"}[k]
    return f'<a href="{href}" style="{st};display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 26px;border-radius:26px;font-size:17px;font-weight:600;text-decoration:none;box-sizing:border-box;{w}">{icon}{t}</a>'
def acc(t,dark=False):
    g="#7FE0D6,#A8F0E8" if dark else "#163E3B,#2E7A75 55%,#3B8C87"
    return f'<em style="font-family:\'Playfair Display\',Georgia,serif;font-style:italic;font-weight:700;letter-spacing:-0.01em;background:linear-gradient(100deg,{g});-webkit-background-clip:text;background-clip:text;color:transparent;padding:0 .06em .08em 0;margin-right:-.05em">{t}</em>'
def h2(t,c=INK,x=""): return f'<h2 style="margin:0;font-size:{34 if M else 48}px;line-height:1.1;font-weight:600;letter-spacing:-0.025em;color:{c};text-wrap:balance;{x}">{t}</h2>'
def h1(t,s=None,c=INK): s=s or (42 if M else 68); return f'<h1 style="margin:0;font-size:{s}px;line-height:1.05;font-weight:600;letter-spacing:-0.032em;color:{c};text-wrap:balance">{t}</h1>'
def h3(t,s=22,c=INK): return f'<h3 style="margin:0;font-size:{s}px;line-height:1.25;font-weight:600;letter-spacing:-0.012em;color:{c}">{t}</h3>'
def p(t,s=18,c=MUTE,x=""): return f'<p style="margin:0;font-size:{17 if M and s>17 else s}px;line-height:1.6;color:{c};max-width:62ch;{x}">{t}</p>'
def todo(t): return f'<span style="display:inline-block;border:1.5px dashed #9A5B00;background:#FFF4DF;color:#6E4100;border-radius:6px;padding:2px 8px;font-size:14px;line-height:1.4;font-weight:600">{t}</span>'
def tl(t,href): return f'<a href="{href}" style="display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:17px;font-weight:600;color:{TEAL};text-decoration:none">{t}{ic(ARR,18)}</a>'
PX=lambda:"20px" if M else "88px"
def sec(c,bg="#fff",py=None,x=""): return f'<section style="background:{bg};padding:{py if py is not None else (56 if M else 112)}px {PX()};box-sizing:border-box;{x}">{c}</section>'
def col(c,g=20,x=""): return f'<div style="display:flex;flex-direction:column;gap:{g}px;{x}">{c}</div>'
def grid(c,cols,g=32,x=""): return f'<div style="display:grid;grid-template-columns:{"minmax(0,1fr)" if M else cols};gap:{g}px;{x}">{c}</div>'
def row(c,g=12,x=""): return f'<div style="display:flex;flex-wrap:wrap;gap:{g}px;{x}">{c}</div>'
def slot(t,st): return f'<div data-picture-slot style="background:{MIST};border-radius:16px;color:{MUTE};font-size:16px;display:flex;align-items:center;justify-content:center;text-align:center;padding:16px;box-sizing:border-box;width:100%;{st}">{t}</div>'
# ---------- illustrations: lower-jaw cutaways, one drawing language
G,BO,TO,ED,RT="#E8BDB0","#F2E6D6","#FFFFFF","#2E7A75","#F7EFE3"
def svg(b,lab): return f'<svg role="img" aria-label="{lab}" viewBox="0 0 240 170" style="display:block;width:100%;height:auto">{b}</svg>'
jaw=f'<rect x="0" y="96" width="240" height="74" fill="{BO}"></rect><path d="M0 88 C40 82 60 84 82 90 L158 90 C180 84 200 82 240 88 L240 112 L0 112 Z" fill="{G}"></path>'
crown="M82 90 C72 62 78 40 96 38 C108 37 112 45 120 45 C128 45 132 37 144 38 C162 40 168 62 158 90 Z"
roots="M82 90 C84 112 90 138 100 152 C108 150 108 124 120 112 C132 124 132 150 140 152 C150 138 156 112 158 90 Z"
def P(d,f,s=ED,w=2.5,x=""): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {x}></path>'
def nb(x,fill=TO): return P(f"M{x} 90 C{x-6} 66 {x} 48 {x+14} 46 C{x+22} 45 {x+26} 50 {x+32} 50 C{x+38} 50 {x+44} 45 {x+50} 47 C{x+62} 50 {x+66} 68 {x+60} 90 Z",fill,"#A9C9C6",2)
def ft(x,w,top,f,s=ED,sw=2.5): return P(f"M{x} 104 C{x-5} 80 {x-3} {top+10} {x+w*.16:.0f} {top+3} Q{x+w/2} {top-4} {x+w*.84:.0f} {top+3} C{x+w+3} {top+10} {x+w+5} 80 {x+w} 104 Q{x+w/2} 120 {x} 104 Z",f,s,sw)
gumf=f'<path d="M0 100 Q12 120 26 104 Q48 126 70 104 Q95 128 120 104 Q145 128 170 104 Q192 126 214 104 Q228 120 240 100 L240 170 L0 170 Z" fill="{G}"></path>'
fr=[(26,44,52),(70,50,44),(120,50,44),(170,44,52)]
ILL={
"implant":svg(jaw+nb(4)+nb(176)+P("M108 88 L132 88 L129 98 L111 98 Z","#C9D6D5")+P("M110 98 L130 98 L126 148 Q120 156 114 148 Z","#9FB9B7")+"".join(P(f"M109 {y} L131 {y+4}","none",ED,2.2) for y in(106,115,124,133))+P(crown,TO),"Cutaway drawing of a dental implant: a post in the jaw bone holding a crown between two natural teeth"),
"rct":svg(jaw+nb(4)+nb(176)+P(roots,RT)+P(crown,TO)+P("M106 66 Q120 60 134 66 L138 88 C140 110 142 128 139 144 C134 128 132 112 120 102 C108 112 106 128 101 144 C98 128 100 110 102 88 Z",PRI,ED,1.5),"Cutaway drawing of a tooth with its root canals filled"),
"align":svg(gumf+"".join(ft(x,w,t,TO,"#A9C9C6",2) for x,w,t in fr)+P("M20 78 C18 52 24 30 40 30 Q50 27 62 31 Q68 34 72 26 Q95 16 118 25 L122 25 Q145 16 168 26 Q172 34 178 31 Q196 27 206 32 C218 36 222 54 220 78 Q192 90 170 78 Q145 92 120 78 Q95 92 70 78 Q48 90 20 78 Z","#7FE0D6",ED,2.5,'fill-opacity=".42"'),"Drawing of a clear aligner sitting over four front teeth"),
"braces":svg(gumf+"".join(ft(x,w,t,TO,"#A9C9C6",2) for x,w,t in fr)+P("M8 82 Q120 68 232 82","none",DEEP,3)+"".join(f'<rect x="{x}" y="{y}" width="18" height="16" rx="3" fill="{PRI}" stroke="{DEEP}" stroke-width="2"></rect>' for x,y in((39,69),(86,66),(136,66),(183,69))),"Drawing of four front teeth with brackets and an archwire"),
"white":svg(gumf+"".join(ft(x,w,t,f) for (x,w,t),f in zip(fr,("#E9D6A8","#F2E6C6","#FAF4E4","#FFFFFF"))),"Drawing of four front teeth stepping from a darker to a lighter shade"),
"veneer":svg(gumf+"".join(ft(x,w,t,TO,"#A9C9C6",2) for x,w,t in(fr[0],fr[3]))+ft(120,50,44,TO)+ft(74,42,52,RT)+f'<g transform="translate(-16 -20)" opacity=".95">{ft(70,50,44,"#D3F6F1")}</g>',"Drawing of a thin veneer shell about to be placed over a front tooth"),
"kids":svg(jaw+nb(4)+nb(176)+f'<g transform="translate(36 30) scale(.7)">{P(roots,RT)}{P(crown,TO)}</g>'+f'<g transform="translate(66 104) scale(.45)">{P(crown,"#CFEDEA",ED,4)}</g>',"Cutaway drawing of a milk tooth with the adult tooth forming beneath it"),
"gum":svg(jaw+nb(4)+nb(176)+P(roots,RT)+P(crown,TO)+P("M4 88 C40 82 60 84 82 91 Q120 104 158 91 C180 84 200 82 236 88","none",TEAL,5),"Cutaway drawing of a tooth with the gum line highlighted"),
}
def illo(k,x=""): return f'<div style="background:{MIST};border-radius:16px;overflow:hidden;padding:20px 0 0;{x}">{ILL[k]}</div>'
T=[("implant","Dental implants","A post placed in the jaw bone to hold a replacement tooth, bridge or denture."),
("rct","Root canal treatment","Removes infected tissue from inside a tooth so the tooth can stay."),
("align","Invisalign and clear aligners","A series of removable clear trays that move teeth in small steps."),
("braces","Orthodontic braces","Fixed brackets and wires for crowding, gaps and bite correction."),
("white","Teeth whitening","Dentist-supervised lightening of natural tooth colour."),
("veneer","Veneers and crowns","Ceramic veneers and zirconia crowns that cover worn, chipped or weak teeth."),
("kids","Kids’ dentistry","Check-ups, fillings and preventive care for children."),
("gum","Gum care and laser gum surgery","Cleaning and laser treatment for bleeding or infected gums.")]
def header(cur):
    logo=f'<a href="{L("home")}" style="display:block;line-height:0"><img src="{u("lockup_color")}" alt="Park-West Family Dentistry® home" style="display:block;width:{168 if M else 222}px;height:auto"></a>'
    if M: return f'<header style="height:72px;box-sizing:border-box;padding:0 12px 0 20px;display:flex;align-items:center;justify-content:space-between;background:#fff">{logo}<button type="button" aria-label="Open menu" style="width:48px;height:48px;border:0;background:transparent;color:{INK};display:flex;align-items:center;justify-content:center">{ic(MENU,26)}</button></header>'
    nav="".join(f'<a href="{L(k)}" style="color:{TEAL if k==cur else INK};font-size:17px;font-weight:{600 if k==cur else 500};text-decoration:none;padding:12px 0">{t}</a>' for k,t in(("tr","Treatments"),("doc","Doctors"),("ab","About"),("co","Contact")))
    return f'<header style="height:92px;box-sizing:border-box;padding:0 88px;display:flex;align-items:center;justify-content:space-between;background:#fff">{logo}<nav aria-label="Main" style="display:flex;align-items:center;gap:36px">{nav}<a href="tel:+919384354888" style="display:inline-flex;gap:8px;align-items:center;color:{INK};font-size:17px;font-weight:500;text-decoration:none">{ic(PHONE,18,TEAL)}93843 54888</a>{btn("Book",L("co"),w="min-height:48px;padding:0 28px")}</nav></header>'
def fab(k):
    mp="top:768px" if k=="home" else "bottom:0"; dp="top:800px" if k=="home" else "bottom:32px"
    if M: return f'<div style="position:absolute;left:0;right:0;{mp};height:76px;box-sizing:border-box;padding:12px 16px;background:#fff;box-shadow:0 -1px 0 {LINE};display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) minmax(0,1fr);gap:8px"><a href="tel:+919384354888" style="display:flex;gap:8px;align-items:center;justify-content:center;border-radius:26px;background:{MIST};color:{INK};font-weight:600;font-size:16px;text-decoration:none">{ic(PHONE,18)}Call</a><a href="{WA}" style="display:flex;gap:8px;align-items:center;justify-content:center;border-radius:26px;background:#25D366;color:{INK};font-weight:600;font-size:16px;text-decoration:none">{wa(18)}WhatsApp</a><a href="{L("co")}" style="display:flex;gap:8px;align-items:center;justify-content:center;border-radius:26px;background:{TEAL};color:#fff;font-weight:600;font-size:16px;text-decoration:none">Book</a></div>'
    return f'<a href="{WA}" aria-label="WhatsApp us" style="position:absolute;right:32px;{dp};width:64px;height:64px;border-radius:32px;background:#25D366;color:{INK};display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(11,34,32,.18)">{wa(32)}</a>'
HRS=f'<div>Mon–Sat 9:30 AM–1:30 PM</div><div>and 4:30–7:30 PM</div><div>Sunday closed</div>'
def footer():
    lk=lambda t,h:f'<a href="{h}" style="color:#fff;text-decoration:none;font-size:17px;display:inline-flex;align-items:center;min-height:{44 if M else 32}px">{t}</a>'
    hd=lambda t:f'<div style="font-size:16px;font-weight:600;color:#A8F0E8">{t}</div>'
    c=[f'<img src="{u("full_dark")}" alt="Park-West Family Dentistry®, smile.empowered" style="width:{200 if M else 210}px;height:auto;display:block">',
    col(hd("Visit")+f'<div style="font-size:17px;line-height:1.6;color:#fff">54, Bharathi Park 7th Cross,<br>next to ICICI Bank, Saibaba Colony,<br>Coimbatore, Tamil Nadu 641043</div>',8),
    col(hd("Hours")+f'<div style="font-size:17px;line-height:1.6;color:#fff">{HRS}</div>',8),
    col(hd("Contact")+lk("93843 54888","tel:+919384354888")+lk("WhatsApp",WA)+lk("Instagram @parkwestcbe","https://www.instagram.com/parkwestcbe/"),4),
    col(hd("Pages")+"".join(lk(t,L(k)) for k,t in(("tr","Treatments"),("doc","Doctors"),("ab","About"),("co","Book"))),4)]
    return f'<footer style="background:{DEEP};padding:{"56px 20px 40px" if M else "80px 88px 48px"};box-sizing:border-box;box-shadow:inset 0 1px 0 #2B5C58">{grid("".join(f"<div>{x}</div>" for x in c),"1.3fr 1.5fr 1.2fr 1.2fr .7fr",36 if M else 40)}<p style="margin:{40 if M else 64}px 0 0;font-size:15px;line-height:1.5;color:#BFD9D6">© 2026 Park-West Family Dentistry®. Information on this site is general and does not replace a consultation.</p></footer>'
def cta(t="Tell us what is bothering you. We’ll find a "+"@@"+" to see you.",a="time"):
    return sec(f'<div style="display:flex;flex-direction:{"column" if M else "row"};gap:{28 if M else 64}px;align-items:{"stretch" if M else "end"};justify-content:space-between"><div style="max-width:760px">{h2(t.replace("@@",acc(a,True)),"#fff")}</div>{row(btn("Book your consultation",L("co"),"l")+btn("WhatsApp us",WA,"ol",wa()),12,"flex:none;"+("flex-direction:column" if M else ""))}</div>',DEEP,64 if M else 104)
def mapbox(h):
    st="stroke:#fff;fill:none;stroke-linecap:round"
    return f'<div style="position:relative;border-radius:16px;overflow:hidden;background:#DCE9E7;height:{h}px"><svg aria-hidden="true" viewBox="0 0 700 460" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%"><rect x="430" y="40" width="190" height="130" rx="10" fill="#C3DDCF"></rect><path d="M-20 330 L720 250" style="{st};stroke-width:26"></path><path d="M250 -20 L320 480 M560 -20 L600 480 M90 -20 L130 480" style="{st};stroke-width:14"></path><path d="M-20 130 L720 80 M-20 430 L720 390 M-20 220 L720 175" style="{st};stroke-width:10"></path><path d="M350 238c0-22 16-38 36-38s36 16 36 38c0 26-36 58-36 58s-36-32-36-58z" fill="{TEAL}" style="stroke:none"></path><circle cx="386" cy="237" r="13" fill="#fff"></circle></svg><div style="position:absolute;left:16px;bottom:16px;background:#fff;color:{INK};border-radius:8px;padding:8px 12px;font-size:15px">Live Google map goes here</div></div>'
def visit():
    d=lambda a,b:f'<div style="display:grid;grid-template-columns:{84 if M else 110}px minmax(0,1fr);gap:16px;padding:18px 0;border-top:1px solid {LINE}"><dt style="font-size:17px;font-weight:600;color:{INK}">{a}</dt><dd style="margin:0;font-size:17px;line-height:1.6;color:{MUTE}">{b}</dd></div>'
    return '<dl style="margin:0">'+d("Address","54, Bharathi Park 7th Cross, next to ICICI Bank, Saibaba Colony, Coimbatore, Tamil Nadu 641043")+d("Hours",HRS+f'<div style="margin-top:8px">{todo("Confirm hours")}</div>')+d("Phone",f'<a href="tel:+919384354888" style="color:{TEAL};font-weight:600">93843 54888</a>')+d("Getting here","Parking and step-free access available")+"</dl>"
def docs(full=False):
    def card(vis,name,q,role,extra): return f'<article style="display:flex;flex-direction:column;gap:24px">{vis}<div style="display:flex;flex-direction:column;gap:8px">{h3(name,28 if not M else 24)}{p(q,18,TEAL,"font-weight:600")}{p(role)}{extra}</div></article>'
    H=360 if M else 520
    a=f'<img src="{u("d1")}" alt="Dr. Abhishek John Samuel in the clinic" style="width:100%;height:{H}px;object-fit:cover;object-position:50% 0;border-radius:16px;display:block">'
    j=f'<div role="img" aria-label="Dr. Jane Elizabeth John, photo to come" style="width:100%;height:{H if not M else 260}px;border-radius:16px;background:{DEEP};display:flex;align-items:center;justify-content:center"><span style="font-weight:500;letter-spacing:-.02em;font-size:{100 if M else 150}px;color:#A8F0E8;line-height:1">JJ</span></div>'
    return grid(card(a,"Dr. Abhishek John Samuel","BDS, MDS (Conservative Dentistry &amp; Endodontics)","Root canal specialist. Also sees patients for implants and cosmetic dentistry.",tl("Read profile",L("doc")))+card(j,"Dr. Jane Elizabeth John","BDS","Dentist. Works alongside Dr. Abhishek at Park-West.",tl("Read profile",L("doc"))),"1.35fr 1fr",48)
def photo(k,h,pos="50% 0",alt="Dr. Abhishek John Samuel speaking in the clinic"): return f'<img src="{u(k)}" alt="{alt}" style="width:100%;height:{h}px;object-fit:cover;object-position:{pos};border-radius:16px;display:block">'
# ---------- pages
def home():
    tx=col(h1(f"Dental care for the whole {acc('family')}, in Saibaba Colony")+p("Check-ups, root canals, implants, aligners and children’s dentistry in one Coimbatore clinic.",20,"#234441","max-width:25em" if not M else "")+row(btn("Book your consultation",L("co"))+btn("WhatsApp us",WA,"o",wa()),12,"margin-top:8px;"+("flex-direction:column" if M else ""))+f'<div style="font-size:20px;color:{DEEP};font-weight:500">smile.empowered</div>',24 if not M else 18)
    if M: hero=f'<section style="background:{WALL};padding:24px 0 0"><div style="padding:0 20px">{tx}</div><img src="{u("d4")}" alt="Dr. Abhishek John Samuel" style="display:block;width:100%;height:312px;object-fit:cover;object-position:50% 0;margin-top:20px"></section>'
    else: hero=f'<section style="position:relative;background:{WALL};height:720px;overflow:hidden"><img src="{u("d4")}" alt="Dr. Abhishek John Samuel" style="position:absolute;right:0;top:0;width:864px;height:720px;object-fit:cover;object-position:50% 0;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 34%);mask-image:linear-gradient(to right,transparent 0,#000 34%)"><div style="position:absolute;left:88px;top:0;bottom:0;width:640px;display:flex;align-items:center">{tx}</div></section>'
    tr=lambda a,b:f'<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start"><div style="font-size:19px;font-weight:600;color:{INK}">{a}</div><div style="font-size:16px;line-height:1.5;color:{MUTE}">{b}</div></div>'
    trust=sec(grid(tr("Since 2009","Caring for families in Saibaba Colony")+tr("MDS-qualified endodontist","Dr. Abhishek John Samuel, Tamil Nadu Dental Council Reg. 13697")+tr("ISO 9001:2015",todo("Needs certificate copy"))+tr("Google rating",todo("Needs live rating and link")),"repeat(4,minmax(0,1fr))",28 if M else 40),"#fff",40 if M else 44,f"border-bottom:1px solid {LINE}")
    tile=lambda k,t,d:f'<a href="{L("im") if k=="implant" else L("tr")}" style="display:flex;flex-direction:column;gap:16px;text-decoration:none;color:{INK}">{illo(k)}<div style="display:flex;flex-direction:column;gap:6px">{h3(t)}{p(d,17)}</div></a>' if not M else f'<a href="{L("im") if k=="implant" else L("tr")}" style="display:grid;grid-template-columns:116px minmax(0,1fr);gap:16px;align-items:center;text-decoration:none;color:{INK}">{illo(k,"padding:10px 0 0")}<div style="display:flex;flex-direction:column;gap:6px">{h3(t,19)}{p(d,16)}</div></a>'
    feat=[T[i] for i in(0,1,2,5,6,4)]
    treats=sec(f'<div style="display:flex;flex-direction:{"column" if M else "row"};justify-content:space-between;align-items:{"start" if M else "end"};gap:16px;margin-bottom:{32 if M else 56}px">{h2("What we "+acc("treat"))}{tl("View all treatments",L("tr"))}</div>'+grid("".join(tile(*t) for t in feat),"repeat(3,minmax(0,1fr))",24 if M else 48))
    pt=lambda a,b:f'<li style="padding:24px 0;border-top:1px solid {LINE};display:flex;flex-direction:column;gap:6px">{h3(a)}{p(b,17)}</li>'
    why=sec(grid(photo("d2",380 if M else 660,"58% 0","Dr. Abhishek John Samuel explaining a treatment with his hand raised")+col(h2(f"One clinic your family can {acc('stay with')}")+'<ul style="list-style:none;margin:12px 0 0;padding:0">'+pt("A root canal specialist in-house","Dr. Abhishek holds an MDS in Conservative Dentistry and Endodontics, the specialty that saves damaged teeth.")+pt("Children, parents and grandparents","From first check-ups to braces, implants and dentures, under one roof.")+pt("Imaging and laser at the clinic","X-ray imaging and laser gum treatment are available here.")+pt("Easy to visit","Parking, step-free access, and payment by card or UPI.")+"</ul>",16,"justify-content:center"),"1fr 1fr",32 if M else 88),WARM)
    dr=sec(f'<div style="margin-bottom:{32 if M else 56}px">{h2("Meet your "+acc("dentists"))}</div>'+docs())
    st=lambda n,a,b:f'<li style="display:flex;flex-direction:column;gap:12px"><span aria-hidden="true" style="font-family:\'Playfair Display\',Georgia,serif;font-style:italic;font-weight:700;font-size:{56 if M else 80}px;line-height:1;color:{TEAL}">{n}</span>{h3(a,24)}{p(b,17)}</li>'
    vis=sec(f'<div style="margin-bottom:{32 if M else 56}px">{h2("How a visit "+acc("works"))}</div><ol style="list-style:none;margin:0;padding:0;display:grid;grid-template-columns:{"minmax(0,1fr)" if M else "repeat(3,minmax(0,1fr))"};gap:{36 if M else 64}px">'+st(1,"Book","Send the form, call or WhatsApp us. The clinic confirms your time.")+st(2,"Check and talk","The dentist examines you, takes an X-ray if needed and explains your options.")+st(3,"Decide and treat","You choose the plan. Treatment starts when you are ready.")+"</ol>",MIST)
    loc=sec(grid(col(h2("Find "+acc("us"))+visit()+row(btn("Get directions",MAPS,"o")),24)+mapbox(320 if M else 560),"1fr 1.3fr",32 if M else 80,"align-items:center"))
    return header("home")+hero+trust+treats+why+dr+vis+loc+cta()
def phead(a,b,extra=""): return sec(col(h1(a,40 if M else 64)+p(b,20,"#234441","max-width:36em")+extra,20,"max-width:900px"),WALL,40 if M else 88)
def treatments():
    big=lambda k,t,d:f'<a href="{L("im")}" style="display:grid;grid-template-columns:{"116px minmax(0,1fr)" if M else "minmax(0,1fr)"};gap:{16 if M else 18}px;text-decoration:none;color:{INK};align-items:{"center" if M else "start"};align-content:start">{illo(k,"padding:10px 0 0" if M else "")}<div style="display:flex;flex-direction:column;gap:6px">{h3(t,19 if M else 22)}{p(d,16 if M else 17)}</div></a>'
    oth=[("Wisdom tooth removal","Assessment and removal of impacted or painful wisdom teeth."),("Smile design","Planning shape, shade and position together before cosmetic work."),("Dentures","Full and partial replacements for missing teeth."),("Snoring appliances","Custom mouthpieces worn at night, after assessment.")]
    o="".join(f'<li style="padding:22px 0;border-top:1px solid {LINE};display:grid;grid-template-columns:{"minmax(0,1fr)" if M else "1fr 1.6fr"};gap:6px 24px">{h3(a,20)}{p(b,17)}</li>' for a,b in oth)
    return header("tr")+phead(f"Treatments, explained {acc('plainly')}","What each treatment is, who it suits and what happens on the day. If you are not sure what you need, book a consultation and we’ll work it out together.")+sec(grid("".join(big(*t) for t in T),"repeat(4,minmax(0,1fr))",28 if M else 40,"" if M else "row-gap:64px"))+sec(grid(h2("Also at "+acc("Park-West"))+f'<ul style="list-style:none;margin:0;padding:0">{o}</ul>',"1fr 1.7fr",28 if M else 64),WARM)+cta("Not sure which one you need? Start with a @@.","check-up")
def implants():
    top=f'<section style="background:{WALL};padding:{"32px 20px 0" if M else "0 88px"};box-sizing:border-box">'+grid(col(f'<a href="{L("tr")}" style="color:{DEEP};font-size:16px;min-height:44px;display:inline-flex;align-items:center;align-self:flex-start">All treatments</a>'+h1("Dental "+acc("implants"),44 if M else 72)+p("A replacement for a missing tooth that is anchored in the jaw bone, so it stands on its own.",20,"#234441","max-width:28em")+row(btn("Book a consultation",L("co"))+btn("Ask on WhatsApp",WA,"o",wa()),12,"margin-top:8px;"+("flex-direction:column" if M else "")),18,"" if M else "padding:88px 0;justify-content:center")+f'<div style="display:flex;align-items:flex-end;{"margin:0 -20px" if M else "margin-right:-88px"}">{ILL["implant"]}</div>',"1fr 1.15fr",28 if M else 64)+"</section>"
    what=sec(grid(h2("What it is")+col(p("An implant is a small post, usually titanium, placed in the bone where a tooth root used to be. Once the bone has healed around it, a crown is fixed on top. Implants can also support a bridge or hold a denture steady.",20,INK)+p("At Park-West, implants range from a single tooth to a full mouth, and digital planning is available."),16),"1fr 1.7fr",20 if M else 64))
    li=lambda t:f'<li style="padding:16px 0;border-top:1px solid {LINE};font-size:18px;line-height:1.5;color:{INK}">{t}</li>'
    who=sec(grid(col(h2("Who it’s for")+f'<ul style="list-style:none;margin:8px 0 0;padding:0">{li("Adults missing one tooth, several or all of them")}{li("People whose denture moves or feels loose")}{li("People who would rather not trim healthy teeth for a bridge")}</ul>',16)+col(h2("Tell us first if")+f'<ul style="list-style:none;margin:8px 0 0;padding:0">{li("You smoke")}{li("You have diabetes, gum disease or a bone condition")}{li("You take blood thinners or bone-strengthening medicine")}</ul>',16),"1fr 1fr",48 if M else 88),WARM)
    steps=[("Assessment","Examination and X-rays to check your gums and how much bone there is."),("Planning","The dentist shows you the plan, the alternatives and the time it will take."),("Placement","The post is placed under local anaesthetic. You go home the same day."),("Healing","The bone joins to the post. This often takes three to six months."),("Your new tooth","A crown, bridge or denture is made to match and fixed in place.")]
    s="".join(f'<li style="display:grid;grid-template-columns:{52 if M else 96}px minmax(0,1fr);gap:16px;padding:{20 if M else 28}px 0;border-top:1px solid {LINE};align-items:baseline"><span aria-hidden="true" style="font-family:\'Playfair Display\',Georgia,serif;font-style:italic;font-weight:700;font-size:{36 if M else 48}px;line-height:1;color:{TEAL}">{i}</span><div style="display:grid;grid-template-columns:{"minmax(0,1fr)" if M else "220px minmax(0,1fr)"};gap:6px 24px">{h3(a)}{p(b,17)}</div></li>' for i,(a,b) in enumerate(steps,1))
    exp=sec(grid(h2("What to "+acc("expect"))+f'<ol style="list-style:none;margin:0;padding:0">{s}</ol>',"1fr 1.7fr",28 if M else 64))
    rec=sec(grid(h2("Recovery basics")+grid(col(h3("First few days")+p("Some swelling, bruising or tenderness is common. Eat soft food, rest, and take medicine as prescribed.",17),8)+col(h3("While it heals")+p("Clean gently around the area as shown. Avoid smoking, which raises the risk of the implant failing.",17),8)+col(h3("Call us if")+p("Pain or swelling gets worse after a few days, bleeding does not stop, or the implant feels loose.",17),8),"repeat(3,minmax(0,1fr))",28),"1fr 1.7fr",28 if M else 64),MIST)
    qs=[("Does it hurt?","Placement is done under local anaesthetic, so the area is numb. Soreness afterwards is common for a few days and is usually managed with prescribed medicine."),("How long do implants last?","Many last for years with good cleaning and regular reviews. The crown on top may need replacing sooner than the post."),("What if I don’t have enough bone?","Some people need a bone graft first, and for others a different option suits better. An X-ray will show which applies to you."),("Is a bridge or denture a better choice?","Sometimes. It depends on your remaining teeth, your health and how long you want treatment to take. We’ll go through each option.")]
    q="".join(f'<details {"open" if i==0 else ""} style="border-top:1px solid {LINE};padding:8px 0"><summary style="font-size:20px;font-weight:600;color:{INK};padding:14px 0;cursor:pointer;line-height:1.35">{a}</summary>{p(b,17,MUTE,"padding:0 0 18px 22px")}</details>' for i,(a,b) in enumerate(qs))
    return header("tr")+top+what+who+exp+rec+sec(grid(h2("Common "+acc("questions"))+f"<div>{q}</div>","1fr 1.7fr",28 if M else 64))+cta("Thinking about an implant? Start with a @@.","conversation")
def doctors():
    def prof(vis,name,q,body,rows,flip,bg):
        r="".join(f'<div style="display:grid;grid-template-columns:{"110px" if M else "150px"} minmax(0,1fr);gap:16px;padding:16px 0;border-top:1px solid {LINE}"><dt style="font-size:17px;font-weight:600;color:{INK}">{a}</dt><dd style="margin:0;font-size:17px;line-height:1.55;color:{MUTE}">{b}</dd></div>' for a,b in rows)
        t=col(h2(name)+p(q,19,TEAL,"font-weight:600")+p(body)+f'<dl style="margin:8px 0 0">{r}</dl>'+row(btn("Book a consultation",L("co"))),16,"justify-content:center")
        return sec(grid((vis+t) if (M or not flip) else (t+vis),"1fr 1fr" if not flip else "1.15fr 1fr",32 if M else 88),bg)
    j=f'<div role="img" aria-label="Dr. Jane Elizabeth John, photo to come" style="min-height:{280 if M else 560}px;border-radius:16px;background:{DEEP};display:flex;align-items:center;justify-content:center"><span style="font-weight:500;letter-spacing:-.02em;font-size:{110 if M else 180}px;color:#A8F0E8;line-height:1">JJ</span></div>'
    return header("doc")+phead(f"The {acc('two dentists')} behind Park-West","Dr. Abhishek John Samuel and Dr. Jane Elizabeth John run the clinic together.")+prof(photo("d1",400 if M else 700,"50% 0","Dr. Abhishek John Samuel seated in the clinic"),"Dr. Abhishek John Samuel","BDS, MDS (Conservative Dentistry &amp; Endodontics)","Dr. Abhishek is an endodontist: a dentist with specialist training in treating the inside of the tooth. Implants and cosmetic dentistry are also part of the practice.",[("Sees you for","Root canal treatment, implants, veneers and crowns, smile design"),("Registration","13697, Tamil Nadu Dental Council"),("Biography",todo("Needs 2–3 lines from the doctor"))],False,"#fff")+prof(j,"Dr. Jane Elizabeth John","BDS","Dr. Jane is a dentist at Park-West and runs the clinic with Dr. Abhishek.",[("Sees you for",todo("Confirm focus areas")),("Registration",todo("Needs number")),("Photo",todo("Needs a portrait"))],True,WARM)+cta("Choose a dentist, or let us @@ you.","match")
def about():
    q=sec(grid(photo("d5",400 if M else 620,"50% 0","Dr. Abhishek John Samuel")+col(f'<blockquote style="margin:0;font-size:{26 if M else 38}px;line-height:1.3;letter-spacing:-0.018em;font-weight:500;color:{INK}">“Our highest priority is providing the very best international-standard dental care, but at the same time, creating a pleasant and relaxing dental experience.”</blockquote>'+p("Dr. Abhishek John Samuel and Dr. Jane Elizabeth John",18,TEAL,"font-weight:600"),24,"justify-content:center"),"1fr 1.25fr",32 if M else 88))
    ap=lambda a,b:col(h3(a,24)+p(b,17),8)
    a=sec(col(h2("How we "+acc("work"))+grid(ap("Explain first","You see what we see, and hear the options before anything begins.")+ap("Save the tooth where we can","Root canal and conservative dentistry are Dr. Abhishek’s specialty.")+ap("Treat the family together","Children, parents and older patients can all be seen here."),"repeat(3,minmax(0,1fr))",28 if M else 64),28 if M else 48),MIST)
    f=sec(col(h2("Inside the "+acc("clinic"))+grid(slot("Clinic photo needed: treatment room",f"height:{260 if M else 460}px")+grid(slot("Clinic photo needed: reception","height:218px" if not M else "height:180px")+slot("Clinic photo needed: imaging or laser","height:218px" if not M else "height:180px"),"minmax(0,1fr)",24),"1.7fr 1fr",24)+grid(ap("Imaging on site","X-rays are taken at the clinic.")+ap("Laser dentistry","Used for gum treatment.")+ap("CAD/CAM crowns","Digitally designed ceramic crowns.")+ap("Access","Parking and step-free entry."),"repeat(4,minmax(0,1fr))",24 if M else 40),28 if M else 48))
    return header("ab")+phead(f"A family clinic in Saibaba Colony {acc('since 2009')}","Park-West Family Dentistry® is run by two dentists and looks after children, parents and grandparents from across Coimbatore.")+q+a+f+cta()
def contact():
    lab=lambda t,i,opt="":f'<label for="{i}" style="font-size:16px;font-weight:600;color:{INK}">{t}{f" <span style=font-weight:400>{opt}</span>".replace("style=font-weight:400","style=\"font-weight:400\"") if opt else ""}</label>'
    box=f"width:100%;box-sizing:border-box;min-height:54px;border:1.5px solid #7E9C99;border-radius:10px;background:#fff;padding:0 16px;font:inherit;font-size:17px;color:{INK}"
    inp=lambda t,i,ty="text",ex="":col(lab(t,i)+f'<input id="{i}" name="{i}" type="{ty}" {ex} style="{box}">',8)
    opts="".join(f"<option>{t}</option>" for t in["Not sure, need a check-up"]+[x[1] for x in T]+["Wisdom tooth removal","Smile design","Dentures","Snoring appliances"])
    sl="".join(f'<label style="display:flex;align-items:center;gap:10px;min-height:54px;padding:0 16px;border:1.5px solid #7E9C99;border-radius:10px;font-size:17px;color:{INK};box-sizing:border-box;cursor:pointer"><input type="radio" name="slot" style="width:20px;height:20px;margin:0;accent-color:{TEAL}">{t}</label>' for t in("Morning, 9:30–1:30","Evening, 4:30–7:30"))
    g2=lambda a:grid(a,"repeat(2,minmax(0,1fr))",20)
    form=f'<form style="display:flex;flex-direction:column;gap:22px;margin:0;font-family:inherit">{g2(inp("Name","name",ex="autocomplete=\"name\"")+inp("Phone","phone","tel","autocomplete=\"tel\""))}{g2(inp("Preferred date","date","date")+col(lab("Treatment of interest","treat")+f"<select id=\"treat\" name=\"treat\" style=\"{box}\">{opts}</select>",8))}<fieldset style="border:0;margin:0;padding:0;min-width:0"><legend style="font-size:16px;font-weight:600;color:{INK};padding:0;margin-bottom:8px">Time slot</legend>{g2(sl)}</fieldset>{col(lab("Message","msg","(optional)")+f"<textarea id=\"msg\" name=\"msg\" rows=\"4\" style=\"{box};padding:14px 16px;resize:vertical\"></textarea>",8)}<button type="button" style="align-self:{"stretch" if M else "flex-start"};min-height:56px;border:0;border-radius:28px;background:{TEAL};color:#fff;font:inherit;font-size:18px;font-weight:600;padding:0 32px;cursor:pointer">Request appointment</button>{p("This is a request, not a confirmed booking. The clinic will contact you to fix the time.",16)}</form>'
    side=col(photo("d3",320 if M else 400,"50% 0","Dr. Abhishek John Samuel talking to camera")+h3("Prefer to talk?",26)+p("Call or message during clinic hours.")+col(btn("Call 93843 54888","tel:+919384354888","o",ic(PHONE))+btn("WhatsApp us",WA,"o",wa()),12),18)
    return header("co")+phead(f"Book your {acc('consultation')}","Tell us when suits you and what you need help with.")+sec(grid(form+side,"1.6fr 1fr",56 if M else 96))+sec(grid(col(h2("Visit "+acc("us"))+visit()+row(btn("Get directions",MAPS,"o")),24)+mapbox(320 if M else 540),"1fr 1.3fr",32 if M else 80,"align-items:center"),WARM)
PG=[("home",home,"Home"),("tr",treatments,"Treatments"),("im",implants,"Treatment page (implants, used for all 8)"),("doc",doctors,"Doctors"),("ab",about,"About"),("co",contact,"Contact and booking")]
FONT='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&amp;family=Playfair+Display:ital,wght@1,700&amp;display=swap">'
try: H=json.load(open(S+"/w/h.json"))
except: H={}
boards={};order=[]
for m in(False,True):
    M=m;x=0
    for k,fn,t in PG:
        n=L(k);w=390 if m else 1440;h=H.get(n,5000)
        b=fn()+footer()+(f'<div style="height:76px;background:{DEEP}"></div>' if m and k!="home" else "")+fab(k)
        root=f'<div style="position:relative;width:{w}px;font-family:\'Inter Tight\',\'Inter\',system-ui,sans-serif;background:#fff;color:{INK};overflow:hidden">{b}</div>'
        doc=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{t}{" on mobile" if m else ""}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONT}
<style>
body{{margin:0}}
a{{color:{TEAL}}}a:hover{{color:{DEEP}}}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible{{outline:3px solid {PRI};outline-offset:3px}}
</style>
</helmet>
{root}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
        open(f"{S}/c/project/{n}","w").write(doc)
        prev=doc.replace("<x-dc>","").replace("</x-dc>","").replace("<helmet>","").replace("</helmet>","").replace('<script src="./support.js"></script>',"")
        for a,i in B.items(): prev=prev.replace("/_blob/"+i, f"file://{S}/a/{a}."+("webp" if a[0]=="d" else "png"))
        open(f"{S}/shot/{n[:-8]}.html","w").write(prev)
        boards[n]=dict(x=x,y=9600 if m else 0,w=w,h=h,title=t+(" · mobile" if m else ""),is_interactive=True);order.append(n);x+=w+80
Y=max([boards[n]["h"] for n in order if n[0]!="m"])+520
for n in order:
    if n[0]=="m": boards[n]["y"]=Y
notes={"t1":dict(x=0,y=-320,text="Desktop, 1440 px",kind="title1",maxW=6000),"t2":dict(x=0,y=Y-320,text="Mobile, 390 px",kind="title1",maxW=2700)}
json.dump({"v":3,"createdOnFiles":{"v":1,"at":datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")},"title":"Park-West Family Dentistry® website frames","launch":{"view":"canvas"},"pages":[],"boards":boards,"order":order,"notes":notes,"designSystems":[]},open(S+"/c/project/canvas.json","w"),ensure_ascii=False,indent=1)
