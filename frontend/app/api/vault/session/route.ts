import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const DB_PATH = path.join(process.cwd(), "mock-worker-data.json");

/** Whether the worker vault has been persisted to disk (signup / mutations). */
export async function GET() {
  try {
    return NextResponse.json({ persisted: fs.existsSync(DB_PATH) });
  } catch {
    return NextResponse.json({ persisted: false });
  }
}
