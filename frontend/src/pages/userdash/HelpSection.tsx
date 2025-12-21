import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Phone, Mail, MessageSquare, Send, HelpCircle } from 'lucide-react';

export default function HelpSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setSending(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Message sent successfully! We\'ll get back to you soon.');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <HelpCircle className="w-8 h-8" />
          Get Help
        </h2>
        <p className="text-muted-foreground mt-2">
          Need assistance? We're here to help. Contact us using the information below or send us a message.
        </p>
      </div>

      {/* Contact Information */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="w-5 h-5 text-blue-600" />
              Phone Support
            </CardTitle>
            <CardDescription>Call us for immediate assistance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Customer Service</p>
              <p className="text-lg font-semibold">+1 (555) 123-4567</p>
              <p className="text-xs text-muted-foreground mt-1">Monday - Friday, 9:00 AM - 6:00 PM EST</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Technical Support</p>
              <p className="text-lg font-semibold">+1 (555) 987-6543</p>
              <p className="text-xs text-muted-foreground mt-1">24/7 Available</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-green-600" />
              Email Support
            </CardTitle>
            <CardDescription>Send us an email for detailed inquiries</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">General Inquiries</p>
              <a href="mailto:support@ecommerce.com" className="text-lg font-semibold text-blue-600 hover:underline">
                support@ecommerce.com
              </a>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Business Inquiries</p>
              <a href="mailto:business@ecommerce.com" className="text-lg font-semibold text-blue-600 hover:underline">
                business@ecommerce.com
              </a>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Technical Support</p>
              <a href="mailto:tech@ecommerce.com" className="text-lg font-semibold text-blue-600 hover:underline">
                tech@ecommerce.com
              </a>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contact Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-purple-600" />
            Send us a Message
          </CardTitle>
          <CardDescription>
            Fill out the form below and we'll get back to you as soon as possible
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Your name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your.email@example.com"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="What's this about?"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Tell us how we can help..."
                rows={6}
                required
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={sending} className="gap-2">
                {sending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Message
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* FAQ Section */}
      <Card>
        <CardHeader>
          <CardTitle>Frequently Asked Questions</CardTitle>
          <CardDescription>Quick answers to common questions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-semibold">How do I track my order?</h4>
            <p className="text-sm text-muted-foreground">
              You can track your order by going to the Orders section in your dashboard. Each order has a tracking number and status.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold">What payment methods do you accept?</h4>
            <p className="text-sm text-muted-foreground">
              We accept all major credit cards, PayPal, and bank transfers for business accounts.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold">How do I return an item?</h4>
            <p className="text-sm text-muted-foreground">
              You can initiate a return from the Orders section. Items can be returned within 30 days of delivery.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold">How do I update my account information?</h4>
            <p className="text-sm text-muted-foreground">
              Go to the Profile section in your dashboard to update your personal information, contact details, and password.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
