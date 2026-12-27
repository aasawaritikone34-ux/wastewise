import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Report from "@/models/Report";

// Change the status of one report
export async function PATCH(request, { params }) {
  try {
        const password = request.headers.get("x-admin-password");
    if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: false }, { status: 401 });
    }
    await connectDB();
    const { id } = await params;
    const { status } = await request.json();

    if (!["Pending", "In Progress", "Resolved"].includes(status)) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const report = await Report.findByIdAndUpdate(id, { status });
    if (!report) {
      return NextResponse.json({ success: false }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH report error:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}