import { deleteCookie } from "@/lib/cookie-helper";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    await deleteCookie("token");
    return NextResponse.json(
      {
        success: true,
        data: {
          message: "Logout successful",
        },
        error: null,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: {
          message: "Logout failed",
          error,
          statusCode: 500,
        },
      },
      { status: 500 }
    );
  }
}
