import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Report from "@/models/Report";

export async function PATCH(request, { params }) {
  try {
    const password = request.headers.get("x-admin-password");
    if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    await connectDB();
    const { id } = await params;
    const { status, assignedTo } = await request.json();
    const changes = {};

    if (["Pending", "In Progress", "Resolved"].includes(status)) changes.status = status;
    if (["", "Rahul Patil", "Sneha Jadhav"].includes(assignedTo)) changes.assignedTo = assignedTo;

    if (Object.keys(changes).length === 0) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const report = await Report.findByIdAndUpdate(id, changes);
    if (!report) {
      return NextResponse.json({ success: false }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH report error:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }

}
export async function DELETE(request, { params }) {
  try {
    const password = request.headers.get("x-admin-password");
    if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    await connectDB();
    const { id } = await params;
    const report = await Report.findByIdAndDelete(id);
    if (!report) {
      return NextResponse.json({ success: false }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE report error:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}