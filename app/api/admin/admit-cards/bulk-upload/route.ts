import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

function extractSubjectsFromRow(student: any) {
  const dynamicSubjects = [];

  // sub1 से sub10 तक कॉलम चेक करेगा (ज़रूरत हो तो 10 को 12 या 15 कर सकते हैं)
  for (let i = 1; i <= 10; i++) {
    const code = student[`sub${i}_code`];
    const subject = student[`sub${i}_name`];
    const date = student[`sub${i}_date`];
    const day = student[`sub${i}_day`];
    const rep = student[`sub${i}_reporting`] || student.reportingTime || "1:30 PM";

    const cleanSubject = subject ? String(subject).trim() : "";
    const cleanCode = code ? String(code).trim() : "";

    // विषय का नाम (या कोड) भरा होने पर लिस्ट में जोड़ें
    if (cleanSubject || cleanCode) {
      dynamicSubjects.push({
        code: cleanCode || "-",
        subject: cleanSubject,
        date: date ? String(date).trim() : "",
        day: day ? String(day).trim() : "",
        reportingTime: String(rep).trim(),
      });
    }
  }

  // कोई fallback schedule नहीं—सिर्फ़ Excel में दिए गए विषय ही सेव होंगे
  return dynamicSubjects;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { students } = body;

    if (!students || !Array.isArray(students)) {
      return NextResponse.json(
        { error: "Invalid data format. Expected an array of students." },
        { status: 400 }
      );
    }

    const uploadPromises = students.map((student) => {
      const subjectsList = extractSubjectsFromRow(student);

      const payload = {
        admitCardNo: student.admitCardNo ? String(student.admitCardNo) : null,
        studentName: String(student.studentName),
        rollCode: student.rollCode ? String(student.rollCode) : null,
        registrationNo: student.registrationNo ? String(student.registrationNo) : null,
        parentName: student.parentName ? String(student.parentName) : null,
        motherName: student.motherName ? String(student.motherName) : null,
        dob: String(student.dob),
        gender: student.gender ? String(student.gender) : null,
        batch: String(student.batch || "High School"),
        email: String(student.email).toLowerCase().trim(),
        examName: String(student.examName || "BSEB MATRIC MODEL EXAMINATION - 2027"),
        sitting: student.sitting ? String(student.sitting) : "2nd Sitting (द्वितीय)",
        feeStatus: student.feeStatus ? String(student.feeStatus) : "PAID (₹229/-)",
        examDate: student.examDate ? String(student.examDate) : subjectsList[0]?.date || "",
        examDay: student.examDay ? String(student.examDay) : subjectsList[0]?.day || "",
        examTime: String(student.examTime || "2:00 PM - 5:00 PM"),
        reportingTime: String(student.reportingTime || "1:30 PM"),
        duration: student.duration ? String(student.duration) : "3 Hours",
        subjects: subjectsList,
        centerName: String(student.centerName),
        centerAddress: student.centerAddress ? String(student.centerAddress) : "",
        roomNo: student.roomNo ? String(student.roomNo) : null,
        seatNo: student.seatNo ? String(student.seatNo) : null,
      };

      return prisma.admitCard.upsert({
        where: { rollNumber: String(student.rollNumber) },
        update: payload,
        create: {
          rollNumber: String(student.rollNumber),
          ...payload,
        },
      });
    });

    await Promise.all(uploadPromises);

    return NextResponse.json({
      success: true,
      message: `${students.length} Admit Cards uploaded/updated successfully!`,
    });
  } catch (error) {
    console.error("Bulk Upload Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}