
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
      <div className="flex-grow pt-[35px]"> {/* Reduced top padding to 35px */}
        <div className="max-w-3xl mx-auto px-6 py-16">
          <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
          
          <div className="mb-8">
            <p className="text-sm text-muted-foreground">Last Updated: February 20, 2025</p>
          </div>
          
          <div className="space-y-8">
            <div className="space-y-4">
              <p>Thank you for using TechLearn!</p>
              <p>This Privacy Policy outlines our practices regarding the collection, use, and disclosure of your information when you use our services.</p>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">1. Data Collected</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Personal Data:</strong> Name, email, phone number, payment details.</li>
                <li><strong>Performance Data:</strong> Scores, percentile ranks, project submissions.</li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">2. Data Usage</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>To allocate internships, improve services, and personalize learning.</li>
                <li>Marketing communications (opt-out via account settings).</li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">3. Data Sharing</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Third-Party Partners:</strong> Performance metrics shared for internship shortlisting.</li>
                <li><strong>Aggregate Data:</strong> Non-identifiable analytics (e.g., cohort averages) used in marketing.</li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">4. Security</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>SSL Encryption:</strong> For all data transmissions.</li>
                <li><strong>Audits:</strong> Biannual vulnerability assessments.</li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Key Disclaimers</h2>
              <div className="p-4 rounded-lg bg-gray-50 mb-4">
                <p><strong>1. No Liability for Third Parties:</strong><br />
                "TechLearn is not responsible for internship terms (stipends, NDAs) set by partner companies."</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50">
                <p><strong>2. Transparency Clause:</strong><br />
                "Percentile ranks are final. Appeals must be submitted within 7 days of results."</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
