"use client";



import { useState, useEffect } from "react";

import { useRouter } from "next/navigation";

import Swal from "sweetalert2";

import { Mail, Search, Printer, FileText, RefreshCw } from "lucide-react";



export default function StudentAdmitCardPortal() {

const router = useRouter();

const [email, setEmail] = useState("");

const [loggedInEmail, setLoggedInEmail] = useState("");

const [loading, setLoading] = useState(false);

const [pageLoading, setPageLoading] = useState(true);

const [admitCardData, setAdmitCardData] = useState<any>(null);



useEffect(() => {

const sessionToken = localStorage.getItem("token");

const userEmail = localStorage.getItem("userEmail");



if (!sessionToken) {

router.push("/login");

} else {

if (userEmail) {

setEmail(userEmail);

setLoggedInEmail(userEmail);

}

setPageLoading(false);

}

}, [router]);



const handleFetchAdmitCard = async (e: React.FormEvent) => {

e.preventDefault();

if (!email) return;



if (loggedInEmail && email.trim().toLowerCase() !== loggedInEmail.trim().toLowerCase()) {

Swal.fire({

icon: "warning",

title: "Access Denied 🔒",

text: "Aap sirf apne registered account ka Admit Card dekh sakte hain!",

customClass: { popup: "rounded-3xl bg-white text-slate-900 border border-blue-500" },

});

setEmail(loggedInEmail);

return;

}



setLoading(true);

setAdmitCardData(null);



try {

const res = await fetch("/api/admit-cards/verify", {

method: "POST",

headers: {

"Content-Type": "application/json",

Authorization: `Bearer ${localStorage.getItem("token")}`,

},

body: JSON.stringify({ email: email.trim() }),

});



const result = await res.json();



if (res.ok) {

setAdmitCardData(result.data);

} else {

Swal.fire({

icon: "error",

title: "Not Found",

text: result.error || "Aapka Admit Card nahi mila.",

customClass: { popup: "rounded-3xl bg-white text-slate-900 border border-blue-500" },

});

}

} catch (error) {

Swal.fire({

icon: "error",

title: "Server Error",

text: "Kuch galat hua. Kripya dubara koshish karein.",

customClass: { popup: "rounded-3xl bg-white text-slate-900 border border-blue-500" },

});

} finally {

setLoading(false);

}

};



const handlePrint = () => {

window.print();

};



if (pageLoading) {

return (

<div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 text-slate-900">

<RefreshCw className="animate-spin text-blue-700 mb-2" size={32} />

<p className="font-bold text-slate-700 uppercase tracking-wider text-xs">

Aapki details verify ho rahi hain...

</p>

</div>

);

}



// Excel/Database se aaye hue subjects hi dikhenge (koi fallback nahi)

const scheduleList = Array.isArray(admitCardData?.subjects)

? admitCardData.subjects

: [];



return (

<div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-blue-50 p-4 md:p-6 text-slate-900 flex flex-col items-center font-sans">

{/* SEARCH CARD */}

<div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 p-6 shadow-xl mb-6 print:hidden">

<div className="text-center mb-6">

<div className="w-12 h-12 bg-blue-50 border border-blue-200 text-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-3">

<FileText size={24} />

</div>

<h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-wide">

DOWNLOAD <span className="text-blue-700">ADMIT CARD</span>

</h1>

<p className="text-xs font-bold text-blue-700 bg-blue-100/80 border border-blue-200 px-3 py-1.5 rounded-lg inline-block mt-2">

Enter your email to Download admit card.

</p>

</div>



<form onSubmit={handleFetchAdmitCard} className="space-y-4">

<div className="relative">

<Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />

<input

type="email"

placeholder="Enter your registered email address..."

required

value={email}

onChange={(e) => setEmail(e.target.value)}

className="w-full bg-slate-50 border border-slate-200 focus:border-blue-700 outline-none rounded-xl py-3.5 pl-12 pr-4 text-sm text-slate-900 font-medium"

/>

</div>



<button

type="submit"

disabled={loading}

className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-700 to-blue-500 font-bold text-sm tracking-wide text-white flex items-center justify-center gap-2 hover:scale-[1.01] transition-all disabled:opacity-50 shadow-md cursor-pointer"

>

{loading ? (

"FETCHING RECORD..."

) : (

<>

<Search size={16} /> VIEW ADMIT CARD

</>

)}

</button>

</form>

</div>



{/* DIGITAL ADMIT CARD VIEW (SCREENSHOT EXACT BOARD FORMAT) */}

{admitCardData && (

<div className="w-full max-w-4xl flex flex-col items-center animate-fadeIn printable-area">

{/* Print Action Bar */}

<div className="w-full bg-white border border-slate-200 rounded-2xl p-3 mb-4 flex items-center justify-between shadow-md print:hidden">

<span className="text-xs text-blue-700 font-semibold flex items-center gap-1.5">

<span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" /> Verify all information before printing.

</span>

<button

onClick={handlePrint}

className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white tracking-wide transition-all shadow-md cursor-pointer"

>

<Printer size={14} /> PRINT / SAVE AS PDF

</button>

</div>



{/* BOARD STYLE ADMIT CARD SHEET */}

<div className="admit-card-sheet w-full bg-white text-black border-2 border-black p-4 md:p-6 shadow-xl relative overflow-hidden">

{/* Watermark */}

<div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none select-none z-0">

<span className="text-6xl md:text-8xl font-black tracking-widest uppercase -rotate-12 whitespace-nowrap">

VIRAAM VAANI

</span>

</div>



<div className="relative z-10">

{/* Top Header */}

<div className="flex items-center justify-between border-b-2 border-black pb-3">

<div className="w-16 h-16 border border-black flex items-center justify-center overflow-hidden shrink-0">

<img src="/images/logo.jpeg" alt="Viraam Vaani Logo" className="w-full h-full object-cover" />

</div>



<div className="text-center px-2">

<h2 className="text-xl md:text-2xl font-black tracking-wide uppercase">VIRAAM VAANI</h2>

<p className="text-xs md:text-sm font-bold tracking-wider uppercase">

EXAMINATION &amp; EVALUATION COUNCIL (VV-EEC)

</p>

<p className="text-xs font-semibold text-slate-800">

विराम वाणी परीक्षा एवं मूल्यांकन परिषद्, चौसा बाजार, बक्सर

</p>

</div>



{/* Barcode Style Roll Box */}

<div className="border border-black px-2.5 py-1.5 text-center shrink-0">

<div className="font-mono text-[10px] tracking-[2px] font-black leading-none mb-1">

|||| || | |||| | ||

</div>

<p className="font-mono text-xs font-black">*{admitCardData.rollNumber}*</p>

</div>

</div>



{/* Exam Banner */}

<div className="text-center py-2 border-b border-black">

<p className="text-xs md:text-sm font-black uppercase tracking-wide">

{admitCardData.examName || "BSEB MATRIC MODEL EXAMINATION - 2027"} | बिहार बोर्ड मैट्रिक मॉडल परीक्षा - 2027

</p>

<div className="inline-block bg-black text-white text-xs font-bold px-4 py-1 mt-1 tracking-wider">

प्रवेश-पत्र / ADMIT CARD

</div>

</div>



{/* Meta Bar */}

<div className="flex flex-wrap justify-between items-center text-xs font-bold border-b border-black py-1.5 px-2 bg-slate-50">

<span>Admit Card No. : {admitCardData.admitCardNo || "VV27-AC-0001"}</span>

<span>Sitting / पाली : {admitCardData.sitting || "2nd Sitting (द्वितीय)"}</span>

<span>Exam Fee Status : {admitCardData.feeStatus || "PAID (₹229/-)"}</span>

</div>



{/* Candidate Info Table + Photo/Sign Box */}

<div className="grid grid-cols-12 border-b border-black mt-2 border-t border-l border-r">

{/* Left Details Table */}

<div className="col-span-9 border-r border-black text-xs">

<table className="w-full border-collapse">

<tbody>

<tr className="border-b border-black">

<td className="p-1.5 font-bold w-2/5 border-r border-black bg-slate-50">

परीक्षार्थी का नाम / Candidate Name

</td>

<td className="p-1.5 font-black uppercase">{admitCardData.studentName}</td>

</tr>

<tr className="border-b border-black">

<td className="p-1.5 font-bold border-r border-black bg-slate-50">

पिता का नाम / Father&apos;s Name

</td>

<td className="p-1.5 font-bold uppercase">{admitCardData.parentName || "—"}</td>

</tr>

<tr className="border-b border-black">

<td className="p-1.5 font-bold border-r border-black bg-slate-50">

माता का नाम / Mother&apos;s Name

</td>

<td className="p-1.5 font-bold uppercase">{admitCardData.motherName || "—"}</td>

</tr>

<tr className="border-b border-black">

<td className="p-1.5 font-bold border-r border-black bg-slate-50">

रोल कोड / Roll Code

</td>

<td className="p-1.5 font-mono font-bold">{admitCardData.rollCode || "74001"}</td>

</tr>

<tr className="border-b border-black">

<td className="p-1.5 font-bold border-r border-black bg-slate-50">

रोल नंबर / Roll Number

</td>

<td className="p-1.5 font-mono font-black">{admitCardData.rollNumber}</td>

</tr>

<tr className="border-b border-black">

<td className="p-1.5 font-bold border-r border-black bg-slate-50">

पंजीयन संख्या / Registration No.

</td>

<td className="p-1.5 font-mono font-bold">{admitCardData.registrationNo || "—"}</td>

</tr>

<tr className="border-b border-black">

<td className="p-1.5 font-bold border-r border-black bg-slate-50">

जन्म तिथि / Date of Birth (DOB)

</td>

<td className="p-1.5 font-bold">

{admitCardData.dob} &nbsp;|&nbsp; Gender : {admitCardData.gender || "—"}

</td>

</tr>

<tr>

<td className="p-1.5 font-bold border-r border-black bg-slate-50">

विद्यालय / School / Coaching

</td>

<td className="p-1.5 font-bold">{admitCardData.batch}</td>

</tr>

</tbody>

</table>

</div>



{/* Right Photo + Signature Column */}

<div className="col-span-3 flex flex-col justify-between">

<div className="flex-1 flex flex-col items-center justify-center p-2 text-center border-b border-black min-h-[140px]">

<span className="text-[10px] font-bold uppercase leading-snug text-slate-700">

CANDIDATE

<br />

PASSPORT PHOTO

<br />

(3.5 cm × 4.5 cm)

</span>

</div>

<div className="p-2 text-center h-16 flex flex-col justify-end">

<p className="text-[10px] font-bold border-t border-dotted border-black pt-1">

परीक्षार्थी का हस्ताक्षर

<br />

Candidate&apos;s Signature

</p>

</div>

</div>

</div>



{/* EXAMINATION SCHEDULE BAR */}

<div className="bg-black text-white text-xs font-bold px-2.5 py-1.5 mt-2 flex flex-wrap justify-between items-center">

<span>परीक्षा कार्यक्रम / EXAMINATION SCHEDULE</span>

<span>दैनिक समय / Daily Timing : {admitCardData.examTime || "2:00 PM – 5:00 PM"}</span>

</div>



{/* SUBJECT TIMETABLE TABLE */}

<table className="w-full border-collapse border border-black text-xs text-center">

<thead>

<tr className="bg-slate-100 border-b border-black font-black">

<th className="border-r border-black p-1.5 w-14">Code</th>

<th className="border-r border-black p-1.5 text-left">Subject / विषय</th>

<th className="border-r border-black p-1.5 w-24">Date</th>

<th className="border-r border-black p-1.5 w-24">Day</th>

<th className="border-r border-black p-1.5 w-20">Reporting</th>

<th className="p-1.5 text-left">Exam Centre / परीक्षा केंद्र</th>

</tr>

</thead>

<tbody>

{scheduleList.length > 0 ? (

scheduleList.map((item: any, idx: number) => (

<tr key={idx} className="border-b border-black">

<td className="border-r border-black p-1.5 font-mono font-bold">{item.code}</td>

<td className="border-r border-black p-1.5 text-left font-bold">{item.subject}</td>

<td className="border-r border-black p-1.5 font-semibold">{item.date}</td>

<td className="border-r border-black p-1.5">{item.day}</td>

<td className="border-r border-black p-1.5 font-semibold">

{item.reportingTime || admitCardData.reportingTime || "1:30 PM"}

</td>

<td className="p-1.5 text-left text-[11px] font-medium">

{admitCardData.centerName}

{admitCardData.roomNo ? ` (Room: ${admitCardData.roomNo})` : ""}

</td>

</tr>

))

) : (

<tr className="border-b border-black">

<td colSpan={6} className="p-3 text-center font-semibold text-slate-600">

इस छात्र के लिए कोई विषय निर्धारित नहीं है।

</td>

</tr>

)}

</tbody>

</table>



{/* IMPORTANT INSTRUCTIONS */}

<div className="border border-black mt-2">

<div className="bg-slate-200 border-b border-black px-2.5 py-1 text-xs font-black">

परीक्षार्थियों के लिए आवश्यक निर्देश / IMPORTANT INSTRUCTIONS FOR CANDIDATES

</div>

<ol className="list-decimal list-inside text-[10.5px] p-2 space-y-0.5 leading-snug font-medium">

<li>

<strong>प्रवेश समय / Entry Time :</strong> परीक्षा प्रारंभ होने से कम से कम 30 मिनट पूर्व ({admitCardData.reportingTime || "1:30 PM"} तक) परीक्षा केंद्र पर उपस्थित हों। परीक्षा शुरू होने के बाद प्रवेश वर्जित होगा।

</li>

<li>

<strong>अनिवार्य दस्तावेज़ / Documents :</strong> परीक्षा कक्ष में यह <strong>प्रवेश-पत्र (Admit Card)</strong> एवं एक फोटो पहचान-पत्र (आधार कार्ड / स्कूल ID) साथ लाना अनिवार्य है।

</li>

<li>

<strong>पेन एवं OMR नियम :</strong> OMR उत्तर-पत्रक भरने के लिए केवल नीले या काले बॉल पेन का प्रयोग करें। व्हाइटनर, ब्लेड या नाखून का प्रयोग वर्जित है।

</li>

<li>

<strong>वर्जित सामग्री / Prohibited Items :</strong> मोबाइल फोन, कैलकुलेटर, स्मार्टवॉच या किसी भी प्रकार के इलेक्ट्रॉनिक उपकरण व चिट-पुर्जे परीक्षा कक्ष में ले जाना सख्त मना है।

</li>

<li>

<strong>सत्यापन / Verification :</strong> किसी भी प्रकार की त्रुटि सुधार हेतु वेबसाइट <strong>www.viraamvaani.in</strong> अथवा हेल्पलाइन <strong>(9288024338)</strong> पर संपर्क करें।

</li>

</ol>

</div>



{/* SIGNATURES FOOTER */}

<div className="grid grid-cols-3 items-end pt-6 pb-2 px-2 text-center text-[11px] font-bold">

<div>

<div className="w-40 border-t border-black mx-auto pt-1">

वीक्षक का हस्ताक्षर (परीक्षा कक्ष में)

<br />

Signature of Invigilator

</div>

</div>



<div>

<div className="w-40 border-t border-black mx-auto pt-1">

केंद्राधीक्षक का हस्ताक्षर व मुहर

<br />

Centre Superintendent

</div>

</div>



<div className="relative">

{/* Stamp + Signature */}

<div className="h-12 flex items-end justify-center relative">

<span className="font-serif italic font-black text-sm relative z-10">Md Adil</span>

<div className="absolute -top-6 w-24 h-24 -rotate-12 opacity-75 pointer-events-none text-[#c53030]">

<svg viewBox="0 0 200 200" className="w-full h-full fill-current">

<circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="4" />

<circle cx="100" cy="100" r="82" fill="none" stroke="currentColor" strokeWidth="2" />

<text x="100" y="65" fontSize="16" fontWeight="900" textAnchor="middle">★ VIRAAM ★</text>

<rect x="12" y="82" width="176" height="36" fill="none" stroke="currentColor" strokeWidth="3" />

<text x="100" y="107" fontSize="22" fontWeight="900" textAnchor="middle">APPROVED</text>

<text x="100" y="145" fontSize="16" fontWeight="900" textAnchor="middle">★ VAANI ★</text>

</svg>

</div>

</div>

<div className="w-44 border-t border-black mx-auto pt-1">

परीक्षा नियंत्रक / Controller of Exam

<br />

(Viraam Vaani, VV-EEC)

</div>

</div>

</div>



{/* BOTTOM CONTACT BAR */}

<div className="border-t-2 border-black pt-1.5 mt-1 flex flex-wrap justify-between text-[10.5px] font-bold px-1">

<span>Website : www.viraamvaani.in</span>

<span>Helpline : 9288024338, 9304024338</span>

<span>Chausa Bajar, Buxar (Bihar)</span>

</div>

</div>

</div>

</div>

)}



{/* A4 Print CSS */}

<style jsx global>{`

@media print {

@page {

size: A4 portrait;

margin: 10mm;

}

body * {

visibility: hidden !important;

}

.printable-area,

.printable-area * {

visibility: visible !important;

}

.printable-area {

position: absolute !important;

top: 0 !important;

left: 0 !important;

width: 100% !important;

}

.print\\:hidden {

display: none !important;

}

.admit-card-sheet {

box-shadow: none !important;

border: 2px solid #000 !important;

}

}

`}</style>

</div>

);

} 