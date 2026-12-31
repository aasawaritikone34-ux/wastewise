
import mongoose from "mongoose";

const ReportSchema = new mongoose.Schema(
  {
        photo: { type: String, default: "" },
            assignedTo: { type: String, default: "" },
                priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    title: {
      type: String,
      required: true,
    },
    area: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      default: "Pending",
    },
  },
  { timestamps: true }
);

const Report =
  mongoose.models.Report || mongoose.model("Report", ReportSchema);

export default Report;
