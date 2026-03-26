import { NextResponse } from "next/server";

export async function POST() {
  setTimeout(() => {
    process.exit(0);
  }, 1000);

  return NextResponse.json({ success: true, message: "服务器正在关闭..." });
}
