import { NextResponse } from "next/server";
import webpush from "web-push";

export async function POST(req: Request) {
  const { publicKey, privateKey, email } = {
    publicKey: process.env.VAPID_PUBLIC_KEY!,
    privateKey: process.env.VAPID_PRIVATE_KEY!,
    email: process.env.VAPID_EMAIL || "mailto:admin@example.com",
  };

  if (!publicKey || !privateKey) {
    return NextResponse.json({ error: "VAPID keys not configured" }, { status: 500 });
  }

  webpush.setVapidDetails(email, publicKey, privateKey);

  const body = await req.json();
  const { subscription, message } = body as {
    subscription: webpush.PushSubscription;
    message: string;
  };

  if (!subscription || !message) {
    return NextResponse.json({ error: "Missing subscription or message" }, { status: 400 });
  }

  try {
    await webpush.sendNotification(
      subscription,
      JSON.stringify({
        title: "Notification",
        body: message,
      })
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Push failed:", err);
    return NextResponse.json({ error: "Push failed" }, { status: 500 });
  }
}
