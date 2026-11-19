import { Resend } from "resend";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error("Missing RESEND_API_KEY environment variable.");
      return Response.json(
        {
          success: false,
          message: "Email service is not configured.",
        },
        { status: 500 },
      );
    }

    const resend = new Resend(apiKey);
    const body = await request.json();
    const { fullName, email, phone, subject, message } = body;

    if (!fullName || !email || !message) {
      return Response.json(
        {
          success: false,
          message: "Full name, email and message are required.",
        },
        { status: 400 },
      );
    }

    const fromEmail = process.env.EMAIL_FROM || "onboarding@resend.dev";
    const toEmail = process.env.EMAIL_TO;

    if (!toEmail) {
      console.error("Missing EMAIL_TO environment variable.");
      return Response.json(
        {
          success: false,
          message: "Recipient email is not configured.",
        },
        { status: 500 },
      );
    }

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: email,
      subject: subject
        ? `New Contact Inquiry - ${subject}`
        : "New Contact Inquiry - AarambhGrow Group of Companies",
      html: `
        <div style="max-width:650px;margin:0 auto;font-family:Arial,sans-serif;background:#ffffff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
          <div style="background:#03254C;padding:25px;">
            <h2 style="margin:0;color:#ffffff;font-size:22px;">New Contact Form Submission</h2>
            <p style="margin:8px 0 0;color:#dbeafe;font-size:14px;">AarambhGrow Group of Companies</p>
          </div>
          <div style="padding:25px;">
            <h3 style="color:#03254C;">Contact Details</h3>
            <p><strong>Full Name:</strong> ${escapeHtml(fullName)}</p>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Phone:</strong> ${escapeHtml(phone || "Not provided")}</p>
            <p><strong>Subject:</strong> ${escapeHtml(subject || "Not selected")}</p>
            <h3 style="color:#03254C;margin-top:25px;">Message</h3>
            <div style="background:#f8fafc;border-left:4px solid #F26522;padding:15px;color:#475569;line-height:1.6;">
              ${escapeHtml(message).replace(/\n/g, "<br />")}
            </div>
            <p style="margin-top:25px;padding-top:15px;border-top:1px solid #e5e7eb;color:#94a3b8;font-size:12px;">
              This message was submitted through the AarambhGrow website.
            </p>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error("Resend API error:", error);
      return Response.json(
        { success: false, message: error.message || "Failed to send email." },
        { status: 500 },
      );
    }

    return Response.json({
      success: true,
      message: "Your message has been sent successfully.",
      id: data?.id,
    });
  } catch (error) {
    console.error("Contact API error:", error);
    return Response.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
