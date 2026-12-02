"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { Mail, Search, Printer, FileText, RefreshCw, AlertCircle } from "lucide-react";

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
        text: "You can only view the Admit Card for your registered account!",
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
          text: result.error || "Your Admit Card was not found.",
          customClass: { popup: "rounded-3xl bg-white text-slate-900 border border-blue-500" },
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Something went wrong. Please try again.",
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
          Verifying your details...
        </p>
      </div>
    );
  }

  // Only subjects fetched from Excel/Database will be displayed (no fallback)
  const scheduleList = Array.isArray(admitCardData?.subjects)
    ? admitCardData.subjects
    : [];

  const primaryDateDisplay =
    scheduleList.length > 0
      ? `${scheduleList[0].date}${scheduleList[0].day ? ` (${scheduleList[0].day})` : ""}`
      : admitCardData?.examDate
      ? `${admitCardData.examDate}${admitCardData?.examDay ? ` (${admitCardData.examDay})` : ""}`
      : "—";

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
            Enter your email to download your admit card.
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

      {/* DIGITAL ADMIT CARD VIEW */}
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

          {/* OUTER ROUNDED BLUE BORDER ADMIT CARD SHEET */}
          <div className="admit-card-sheet w-full bg-white text-slate-900 border-[2.5px] border-[#1d4ed8] rounded-2xl p-5 md:p-7 shadow-xl relative overflow-hidden">
            {/* Diagonal Watermark */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.045] pointer-events-none select-none z-0">
              <span className="text-6xl md:text-8xl font-black tracking-widest uppercase -rotate-12 whitespace-nowrap text-slate-900">
                VIRAAM VAANI
              </span>
            </div>

            <div className="relative z-10">
              {/* TOP HEADER */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b-[2.5px] border-[#1d4ed8]">
                {/* Rounded Square Logo Box */}
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl border border-slate-200 bg-white shadow-sm p-1.5 flex items-center justify-center overflow-hidden shrink-0">
                  <img
                    src="/images/logo.jpeg"
                    alt="Viraam Vaani Logo"
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>

                {/* Center Brand & Subtitle */}
                <div className="text-center flex-1">
                  <h2 className="text-xl md:text-2xl font-black tracking-wide uppercase text-slate-900 leading-tight">
                    VIRAAM VAANI
                  </h2>
                  <p className="text-[11px] md:text-xs font-extrabold tracking-widest uppercase text-[#1d4ed8] mt-0.5">
                    OFFICIAL EXAMINATION ADMIT CARD
                  </p>
                </div>

                {/* Right Original Pass Pill + Ref */}
                <div className="text-right shrink-0">
                  <div className="inline-block bg-blue-50 border border-blue-200 text-[#1d4ed8] text-[10px] md:text-[11px] font-extrabold px-3 py-1 rounded-lg tracking-wider uppercase">
                    ORIGINAL PASS
                  </div>
                  <p className="text-xs font-bold text-slate-700 mt-1.5">
                    Ref:{" "}
                    <span className="text-[#1d4ed8] font-extrabold">
                      {admitCardData.registrationNo || admitCardData.admitCardNo || "—"}
                    </span>
                  </p>
                </div>
              </div>

              {/* 3-COLUMN TOP CARDS: STUDENT PARTICULARS | EXAMINATION LOGISTICS | PHOTO */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-5">
                {/* Card 1: STUDENT PARTICULARS */}
                <div className="md:col-span-5 bg-slate-50/60 border border-slate-200 border-l-[3.5px] border-l-[#1d4ed8] rounded-xl p-4 shadow-2xs">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#1d4ed8] mb-3">
                    STUDENT PARTICULARS
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-slate-500 font-medium">Full Name:</span>
                      <span className="font-black uppercase text-slate-900 text-right">
                        {admitCardData.studentName || "—"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-slate-500 font-medium">Roll Number:</span>
                      <span className="bg-blue-50 text-[#1d4ed8] font-extrabold px-2 py-0.5 rounded font-mono">
                        {admitCardData.rollNumber || "—"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-slate-500 font-medium">Reg Number:</span>
                      <span className="font-bold text-slate-800 font-mono">
                        {admitCardData.registrationNo || "—"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-slate-500 font-medium">Parent Name:</span>
                      <span className="font-bold text-slate-800 uppercase text-right">
                        {admitCardData.parentName || "—"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-slate-500 font-medium">Date of Birth:</span>
                      <span className="font-bold text-slate-800">
                        {admitCardData.dob || "—"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-slate-500 font-medium">Class:</span>
                      <span className="font-extrabold text-slate-900 text-right">
                        {admitCardData.batch || "—"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card 2: EXAMINATION LOGISTICS */}
                <div className="md:col-span-5 bg-slate-50/60 border border-slate-200 border-l-[3.5px] border-l-[#1d4ed8] rounded-xl p-4 shadow-2xs">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#1d4ed8] mb-3">
                    EXAMINATION LOGISTICS
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between items-start gap-3">
                      <span className="text-slate-500 font-medium shrink-0">Exam Name:</span>
                      <span className="font-black text-slate-900 text-right leading-snug">
                        {admitCardData.examName || "BSEB Matric Model Exam - 2027"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-slate-500 font-medium">Date:</span>
                      <span className="font-extrabold text-[#1d4ed8] text-right">
                        {primaryDateDisplay}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-slate-500 font-medium">Time:</span>
                      <span className="font-extrabold text-slate-900">
                        {admitCardData.examTime || "2.00PM - 5.00PM"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-slate-500 font-medium">Reporting:</span>
                      <span className="bg-rose-50 text-rose-600 font-extrabold px-2 py-0.5 rounded">
                        {admitCardData.reportingTime || "1.30 PM"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-slate-500 font-medium">Duration:</span>
                      <span className="font-bold text-slate-800 text-right">
                        {admitCardData.duration || "2 Hrs 45 Min / 3 Hrs 15 Min"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card 3: PASSPORT PHOTO BOX */}
                <div className="md:col-span-2 flex flex-col">
                  <div className="flex-1 min-h-[165px] border-2 border-dashed border-slate-400 rounded-xl bg-slate-50/40 p-3 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500 leading-relaxed">
                      AFFIX PASSPORT
                      <br />
                      SIZE
                      <br />
                      PHOTOGRAPH
                      <br />
                      HERE
                    </span>
                    <span className="text-[9px] font-semibold text-slate-400 mt-2">
                      (Self Attested)
                    </span>
                  </div>
                </div>
              </div>

              {/* TEST VENUE CARD */}
              <div className="mt-4 bg-slate-50/70 border border-slate-200 rounded-xl p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  TEST VENUE:
                </p>
                <p className="text-sm md:text-base font-black text-slate-900 mt-1">
                  {admitCardData.centerName || "—"}
                  {admitCardData.roomNo ? ` (Room: ${admitCardData.roomNo})` : ""}
                </p>
                {admitCardData.centerAddress && (
                  <p className="text-xs font-semibold text-slate-600 mt-0.5">
                    {admitCardData.centerAddress}
                  </p>
                )}
              </div>

              {/* SUBJECT SCHEDULE TABLE (Dynamic based on Excel subjects) */}
              {scheduleList.length > 0 && (
                <div className="mt-4 border border-blue-200 rounded-xl overflow-hidden bg-white">
                  <div className="bg-blue-50/90 border-b border-blue-200 px-4 py-2 flex flex-wrap justify-between items-center">
                    <span className="text-xs font-black uppercase tracking-wider text-[#1d4ed8]">
                      EXAMINATION / SUBJECT SCHEDULE
                    </span>
                    <span className="text-[11px] font-bold text-slate-600">
                      Sitting: {admitCardData.sitting || "2nd Sitting"}
                    </span>
                  </div>
                  <table className="w-full border-collapse text-xs text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-extrabold">
                        <th className="py-2 px-3 w-16">Code</th>
                        <th className="py-2 px-3">Subject</th>
                        <th className="py-2 px-3 w-28">Date</th>
                        <th className="py-2 px-3 w-28">Day</th>
                        <th className="py-2 px-3 w-24 text-right">Reporting</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {scheduleList.map((item: any, idx: number) => (
                        <tr key={idx} className="hover:bg-blue-50/30">
                          <td className="py-2 px-3 font-mono font-bold text-[#1d4ed8]">
                            {item.code || "—"}
                          </td>
                          <td className="py-2 px-3 font-bold text-slate-900">
                            {item.subject}
                          </td>
                          <td className="py-2 px-3 font-semibold text-slate-700">
                            {item.date || "—"}
                          </td>
                          <td className="py-2 px-3 text-slate-600">
                            {item.day || "—"}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-rose-600">
                            {item.reportingTime || admitCardData.reportingTime || "1:30 PM"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* CANDIDATE INSTRUCTIONS BOX (BILINGUAL: HINDI + ENGLISH) */}
              <div className="mt-4 bg-blue-50/40 border border-blue-200 rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-xs font-black text-[#1d4ed8] pb-2 mb-2.5 border-b border-blue-100">
                  <AlertCircle size={15} className="text-[#1d4ed8] shrink-0" />
                  <span>महत्वपूर्ण निर्देश / CANDIDATE INSTRUCTIONS</span>
                </div>
                <ol className="list-decimal list-inside text-[11px] text-slate-700 space-y-1.5 leading-relaxed font-medium">
                  <li>
                    परीक्षा केंद्र पर इस <strong className="text-[#1d4ed8]">Admit Card</strong> को प्रिंट कराकर साथ लाना अनिवार्य है। / It is mandatory to bring a printed copy of this <strong className="text-[#1d4ed8]">Admit Card</strong> to the examination centre.
                  </li>
                  <li>
                    परीक्षा शुरू होने के समय से कम से कम <strong className="text-slate-900">30 मिनट पहले</strong> रिपोर्टिंग समय पर केंद्र पहुंचें। / Arrive at the examination centre at least <strong className="text-slate-900">30 minutes prior</strong> to the reporting time.
                  </li>
                  <li>
                    मोबाइल फोन, स्मार्ट वॉच, कैलकुलेटर या कोई भी इलेक्ट्रॉनिक उपकरण अंदर लाना सख्त निषिद्ध है। / Mobile phones, smart watches, calculators, or any other electronic devices are strictly prohibited inside the exam hall.
                  </li>
                  <li>
                    OMR/Answer Sheet भरने के लिए केवल नीले या काले बॉलपॉइंट पेन का उपयोग करें। / Use only a blue or black ballpoint pen to fill out the OMR/Answer Sheet.
                  </li>
                  <li>
                    किसी भी प्रकार की अनुचित साधन (Cheating) का उपयोग करने पर परीक्षा तुरंत रद्द कर दी जाएगी। / Use of any unfair means (cheating) will lead to immediate cancellation of the examination.
                  </li>
                  <li>
                    सत्यापन के लिए अपना एक वैध सरकारी पहचान पत्र <strong className="text-slate-900">(ID Proof)</strong> साथ रखें। / Carry a valid government-issued photo identity card <strong className="text-slate-900">(ID Proof)</strong> for verification.
                  </li>
                </ol>
              </div>

              {/* FOOTER SIGNATURES & STAMP */}
              <div className="grid grid-cols-3 items-end pt-12 pb-2 px-2 text-center text-xs">
                {/* Left: Candidate Signature */}
                <div>
                  <div className="w-40 border-t border-slate-400 mx-auto pt-1.5 font-bold text-slate-700">
                    Candidate Signature
                  </div>
                </div>

                {/* Middle: Watermark Text */}
                <div className="pb-1">
                  <span className="font-mono text-[10.5px] text-slate-400 tracking-wide">
                    Generated securely via Viraam Vaani
                  </span>
                </div>

                {/* Right: Approved Stamp + Md Adil Signature */}
                <div className="relative">
                  <div className="h-10 flex items-end justify-center relative">
                    <span className="font-serif italic font-black text-base text-slate-900 relative z-10">
                      Md Adil
                    </span>
                    <div className="absolute -top-11 w-28 h-28 -rotate-12 opacity-80 pointer-events-none text-[#c53030]">
                      <svg viewBox="0 0 200 200" className="w-full h-full fill-current">
                        <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="4" />
                        <circle cx="100" cy="100" r="82" fill="none" stroke="currentColor" strokeWidth="2" />
                        <text x="100" y="62" fontSize="16" fontWeight="900" textAnchor="middle">
                          ★ VIRAAM ★
                        </text>
                        <rect x="12" y="80" width="176" height="38" fill="none" stroke="currentColor" strokeWidth="3.5" />
                        <text x="100" y="106" fontSize="22" fontWeight="900" textAnchor="middle">
                          APPROVED
                        </text>
                        <text x="100" y="148" fontSize="16" fontWeight="900" textAnchor="middle">
                          ★ VAANI ★
                        </text>
                      </svg>
                    </div>
                  </div>
                  <div className="w-44 border-t-2 border-slate-900 mx-auto pt-1.5 font-black text-slate-900">
                    Authorized Signatory
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* A4 Print CSS (Single Page Fix - No Blank 2nd Page) */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 8mm;
          }
          html,
          body {
            height: auto !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            overflow: visible !important;
          }
          body * {
            visibility: hidden !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .printable-area,
          .printable-area * {
            visibility: visible !important;
          }
          .printable-area {
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .admit-card-sheet {
            box-shadow: none !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
    </div>
  );
}