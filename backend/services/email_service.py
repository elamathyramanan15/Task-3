import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

SENDER_EMAIL = "instagramclone.team@gmail.com"
SENDER_PASSWORD = "ztldktromrsxoqjj"

def send_otp_email(receiver_email, otp):

    subject = "Instagram Clone OTP Verification"

    body = f"""
    Your OTP for Instagram Clone Signup is:

    {otp}

    This OTP is valid for 5 minutes.
    """

    msg = MIMEMultipart()
    msg['From'] = SENDER_EMAIL
    msg['To'] = receiver_email
    msg['Subject'] = subject

    msg.attach(MIMEText(body, 'plain'))

    try:
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()

        server.login(SENDER_EMAIL, SENDER_PASSWORD)

        server.send_message(msg)

        server.quit()

        print("✅ OTP Email Sent Successfully")

        return True

    except Exception as e:
        print("❌ Email Error:", e)
        return False