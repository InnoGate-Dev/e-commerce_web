package service

import (
	"bytes"
	"fmt"
	"html/template"
	"net/smtp"
	"os"
)

// EmailService handles sending emails
type EmailService struct {
	smtpHost     string
	smtpPort     string
	smtpUsername string
	smtpPassword string
	fromEmail    string
	fromName     string
	frontendURL  string
}

// NewEmailService creates a new email service
func NewEmailService() *EmailService {
	return &EmailService{
		smtpHost:     getEnv("SMTP_HOST", "smtp.gmail.com"),
		smtpPort:     getEnv("SMTP_PORT", "587"),
		smtpUsername: getEnv("SMTP_USERNAME", ""),
		smtpPassword: getEnv("SMTP_PASSWORD", ""),
		fromEmail:    getEnv("SMTP_FROM_EMAIL", ""),
		fromName:     getEnv("SMTP_FROM_NAME", "E-Commerce Support"),
		frontendURL:  getEnv("FRONTEND_URL", "http://localhost:8080"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

// SendPasswordResetEmail sends a password reset email to the user
func (s *EmailService) SendPasswordResetEmail(toEmail, toName, resetToken string) error {
	resetLink := fmt.Sprintf("%s/reset-password/%s", s.frontendURL, resetToken)

	subject := "Reset Your Password"
	htmlBody := s.generatePasswordResetHTML(toName, resetLink)
	plainBody := s.generatePasswordResetPlain(toName, resetLink)

	return s.sendEmail(toEmail, subject, htmlBody, plainBody)
}

// sendEmail sends an email using SMTP
func (s *EmailService) sendEmail(to, subject, htmlBody, plainBody string) error {
	// Check if SMTP is configured
	if s.smtpUsername == "" || s.smtpPassword == "" {
		// For development: just log the email
		fmt.Printf("\n=== EMAIL (SMTP Not Configured) ===\n")
		fmt.Printf("To: %s\n", to)
		fmt.Printf("Subject: %s\n", subject)
		fmt.Printf("Body:\n%s\n", plainBody)
		fmt.Printf("===================================\n\n")
		return nil
	}

	// Build the email message
	message := s.buildEmailMessage(to, subject, htmlBody, plainBody)

	// Set up authentication
	auth := smtp.PlainAuth("", s.smtpUsername, s.smtpPassword, s.smtpHost)

	// Send the email
	addr := fmt.Sprintf("%s:%s", s.smtpHost, s.smtpPort)
	err := smtp.SendMail(addr, auth, s.fromEmail, []string{to}, message)

	if err != nil {
		return fmt.Errorf("failed to send email: %w", err)
	}

	return nil
}

// buildEmailMessage builds the complete email message with headers
func (s *EmailService) buildEmailMessage(to, subject, htmlBody, plainBody string) []byte {
	var buf bytes.Buffer

	buf.WriteString(fmt.Sprintf("From: %s <%s>\r\n", s.fromName, s.fromEmail))
	buf.WriteString(fmt.Sprintf("To: %s\r\n", to))
	buf.WriteString(fmt.Sprintf("Subject: %s\r\n", subject))
	buf.WriteString("MIME-Version: 1.0\r\n")
	buf.WriteString("Content-Type: multipart/alternative; boundary=\"boundary123\"\r\n")
	buf.WriteString("\r\n")

	// Plain text part
	buf.WriteString("--boundary123\r\n")
	buf.WriteString("Content-Type: text/plain; charset=UTF-8\r\n")
	buf.WriteString("\r\n")
	buf.WriteString(plainBody)
	buf.WriteString("\r\n\r\n")

	// HTML part
	buf.WriteString("--boundary123\r\n")
	buf.WriteString("Content-Type: text/html; charset=UTF-8\r\n")
	buf.WriteString("\r\n")
	buf.WriteString(htmlBody)
	buf.WriteString("\r\n\r\n")

	buf.WriteString("--boundary123--\r\n")

	return buf.Bytes()
}

// generatePasswordResetHTML generates HTML email body for password reset (Google-style)
func (s *EmailService) generatePasswordResetHTML(name, resetLink string) string {
	tmpl := `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
    <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Password Reset Request</h1>
        </div>
        
        <!-- Content -->
        <div style="padding: 40px 30px;">
            <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                Hi {{.Name}},
            </p>
            
            <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                We received a request to reset your password. Click the button below to create a new password:
            </p>
            
            <!-- Button -->
            <div style="text-align: center; margin: 30px 0;">
                <a href="{{.ResetLink}}" 
                   style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                          color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 6px; 
                          font-size: 16px; font-weight: 600; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);">
                    Reset Password
                </a>
            </div>
            
            <p style="color: #666666; font-size: 14px; line-height: 1.6; margin: 20px 0; padding: 15px; background-color: #f8f9fa; border-left: 4px solid #667eea; border-radius: 4px;">
                <strong>Security tip:</strong> This link will expire in 1 hour for your security. If you didn't request this, you can safely ignore this email.
            </p>
            
            <p style="color: #666666; font-size: 14px; line-height: 1.6; margin: 20px 0 0;">
                If the button doesn't work, copy and paste this link into your browser:
            </p>
            <p style="color: #667eea; font-size: 13px; word-break: break-all; margin: 5px 0 20px; font-family: monospace;">
                {{.ResetLink}}
            </p>
        </div>
        
        <!-- Footer -->
        <div style="background-color: #f8f9fa; padding: 20px 30px; border-top: 1px solid #e9ecef;">
            <p style="color: #999999; font-size: 12px; line-height: 1.5; margin: 0; text-align: center;">
                This email was sent by E-Commerce Platform. If you have any questions, please contact our support team.
            </p>
        </div>
    </div>
</body>
</html>
`

	t := template.Must(template.New("email").Parse(tmpl))
	var buf bytes.Buffer
	t.Execute(&buf, map[string]string{
		"Name":      name,
		"ResetLink": resetLink,
	})

	return buf.String()
}

// generatePasswordResetPlain generates plain text email body for password reset
func (s *EmailService) generatePasswordResetPlain(name, resetLink string) string {
	return fmt.Sprintf(`Hi %s,

We received a request to reset your password.

To reset your password, click the link below (or copy and paste it into your browser):

%s

This link will expire in 1 hour for your security.

If you didn't request this password reset, you can safely ignore this email. Your password will remain unchanged.

Best regards,
E-Commerce Support Team
`, name, resetLink)
}

// SendWelcomeEmail sends a welcome email to new users
func (s *EmailService) SendWelcomeEmail(toEmail, toName string) error {
	subject := "Welcome to E-Commerce Platform!"
	htmlBody := s.generateWelcomeHTML(toName)
	plainBody := fmt.Sprintf("Hi %s,\n\nWelcome to E-Commerce Platform! We're excited to have you on board.\n\nBest regards,\nE-Commerce Support Team", toName)

	return s.sendEmail(toEmail, subject, htmlBody, plainBody)
}

// generateWelcomeHTML generates HTML for welcome email
func (s *EmailService) generateWelcomeHTML(name string) string {
	tmpl := `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; padding: 30px;">
        <h1 style="color: #667eea;">Welcome to E-Commerce Platform!</h1>
        <p style="color: #333333; font-size: 16px;">Hi {{.Name}},</p>
        <p style="color: #333333; font-size: 16px;">Thank you for joining us! We're excited to have you on board.</p>
        <p style="color: #666666; font-size: 14px;">Best regards,<br>E-Commerce Support Team</p>
    </div>
</body>
</html>
`

	t := template.Must(template.New("welcome").Parse(tmpl))
	var buf bytes.Buffer
	t.Execute(&buf, map[string]string{"Name": name})

	return buf.String()
}
