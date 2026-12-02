import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

type SubjectScheduleItem = {
  code: string;
  subject: string;
  date: string;
  day: string;
  reportingTime: string;
};

// "DD-MM-YYYY" ya standard date string ko safely Date object mein badalne ka helper
function parseFlexibleDate(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  const trimmed = String(dateStr).trim();

  // Match DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10) - 1;
    const year = parseInt(dmyMatch[3], 10);
    const parsed = new Date(year, month, day);
    return isNaN(parsed.getTime()) ? null : parsed;
  }

  const fallback = new Date(trimmed);
  return isNaN(fallback.getTime()) ? null : fallback;
}

// Sirf wahi subjects nikaalna jo Excel/DB mein bhare gaye hain (bina kisi fallback ke)
function extractSubjects(admitCard: any, maxSubjects = 10): SubjectScheduleItem[] {
  const defaultReporting = admitCard?.reportingTime || "1:30 PM";

  // 1. Agar admitCard.subjects pehle se array ke roop mein saved hai
  if (Array.isArray(admitCard?.subjects) && admitCard.subjects.length > 0) {
    return admitCard.subjects
      .filter((item: any) => item && (String(item.subject || item.name || "").trim() || String(item.code || "").trim()))
      .map((item: any) => ({
        code: String(item.code ?? "").trim(),
        subject: String(item.subject ?? item.name ?? "").trim(),
        date: String(item.date ?? "").trim(),
        day: String(item.day ?? "").trim(),
        reportingTime: String(item.reportingTime ?? defaultReporting).trim(),
      }));
  }

  // 2. Agar sub1_name, sub1_code, sub1_date, sub1_day format mein columns hain
  const fromColumns: SubjectScheduleItem[] = [];
  for (let i = 1; i <= maxSubjects; i++) {
    const code = String(admitCard?.[`sub${i}_code`] ?? "").trim();
    const name = String(admitCard?.[`sub${i}_name`] ?? "").trim();
    const date = String(admitCard?.[`sub${i}_date`] ?? "").trim();
    const day = String(admitCard?.[`sub${i}_day`] ?? "").trim();

    if (name || code) {
      fromColumns.push({
        code,
        subject: name,
        date,
        day,
        reportingTime: defaultReporting,
      });
    }
  }

  return fromColumns;
}

export async function POST(req: NextRequest) {
  try {
    // 1. Bearer Token Extract karo Header se
    const authHeader = req.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized access. Token missing." },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];

    if (!token || token === "null" || token === "undefined") {
      return NextResponse.json(
        { error: "Session expired. Please Login Again" },
        { status: 401 }
      );
    }

    // 2. Token Ko Decode Karke Logged-In User Ka Email Pata Karo
    let loggedInUserEmail = "";
    try {
      const decoded: any = process.env.JWT_SECRET
        ? jwt.verify(token, process.env.JWT_SECRET)
        : jwt.decode(token);

      if (!decoded || !decoded.email) {
        return NextResponse.json(
          { error: "Invalid Session Token. Please login again." },
          { status: 401 }
        );
      }
      loggedInUserEmail = String(decoded.email).toLowerCase().trim();
    } catch (err) {
      return NextResponse.json(
        { error: "Session expired or invalid. Please login again." },
        { status: 401 }
      );
    }

    // 3. Request Body se Email Nikaalo
    const body = await req.json();
    const requestedEmail = body.email ? String(body.email).toLowerCase().trim() : "";

    if (!requestedEmail) {
      return NextResponse.json({ error: "Email address is required" }, { status: 400 });
    }

    // 🔒 MAIN SECURITY GUARD:
    if (loggedInUserEmail !== requestedEmail) {
      return NextResponse.json(
        { error: "Access Denied!" },
        { status: 403 }
      );
    }

    // 🔍 STEP 1: Database Check for User Status
    const existingUser = await prisma.user.findUnique({
      where: { email: loggedInUserEmail },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "Account not found on this portal. Please complete registration." },
        { status: 404 }
      );
    }

    if (existingUser.status !== "APPROVED") {
      return NextResponse.json(
        { error: `Account status: ${existingUser.status}. Contact admin.` },
        { status: 403 }
      );
    }

    // 🔍 STEP 2: Database Fetch Admit Card
    const admitCard = await prisma.admitCard.findFirst({
      where: { email: loggedInUserEmail },
    });

    if (!admitCard) {
      return NextResponse.json(
        { error: "Your admit card will be available soon." },
        { status: 404 }
      );
    }

    // ✅ Sirf Excel/DB mein diye gaye subjects nikaalein
    const subjectsList = extractSubjects(admitCard);

    // 🚨 STEP 3: EXAM DATE EXPIRY CHECK (Last Exam Date + 1 Day Expiry)
    let latestExamDate: Date | null = parseFlexibleDate((admitCard as any).examDate);

    for (const sub of subjectsList) {
      const parsedSubDate = parseFlexibleDate(sub?.date);
      if (parsedSubDate && (!latestExamDate || parsedSubDate > latestExamDate)) {
        latestExamDate = parsedSubDate;
      }
    }

    if (latestExamDate) {
      const expiryDate = new Date(latestExamDate);
      expiryDate.setDate(expiryDate.getDate() + 1);
      expiryDate.setHours(23, 59, 59, 999);

      if (new Date() > expiryDate) {
        return NextResponse.json(
          { error: "This Admit Card has expired (Exam schedule completed)." },
          { status: 410 }
        );
      }
    }

    // Sab Sahi Hai -> Clean subjects array ke saath Success Return
    return NextResponse.json({
      success: true,
      data: {
        ...admitCard,
        subjects: subjectsList,
      },
    });
  } catch (error) {
    console.error("Student verify error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}