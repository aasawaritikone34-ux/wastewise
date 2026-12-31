
import { NextResponse, connection } from "next/server";
import connectDB from "@/lib/mongodb";
import Report from "@/models/Report";

// Get all waste reports
export async function GET() {
  await connection();

  try {
    await connectDB();
    const reports = await Report.find().sort({ createdAt: -1 });

    return NextResponse.json({ success: true, reports });
  } catch (error) {
    console.error("GET reports error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch reports" },
      { status: 500 }
    );
  }
}

// Add a new waste report
export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
        const { title, area, category, photo = "" } = body;
            const { priority = "Medium" } = body;

    if (photo && (!photo.startsWith("data:image/jpeg;base64,") || photo.length > 500000)) {
      return NextResponse.json(
        { success: false, message: "Photo is invalid or too large" },
        { status: 400 }
      );
    }

    if (!title || !area || !category) {
      return NextResponse.json(
        { success: false, message: "Please fill all fields" },
        { status: 400 }
      );
    }

       const report = await Report.create({ title, area, category, photo, priority })

    return NextResponse.json({ success: true, report }, { status: 201 });
  } catch (error) {
    console.error("POST report error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create report" },
      { status: 500 }
    );
  }
}