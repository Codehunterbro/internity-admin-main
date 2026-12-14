
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100">
      <div className="container mx-auto px-4 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Company Info */}
          <div>
            <Link to="/" className="inline-block mb-6">
              <span className="text-2xl font-bold text-brand-purple">TechLearn</span>
            </Link>
            <p className="text-muted-foreground mb-6 max-w-xs">
              Transform your passion into expertise with our diverse range of expert-led courses. 
              Learn at your own pace, anywhere, anytime.
            </p>
            <div className="flex space-x-4">
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground hover:bg-brand-purple hover:text-white transition-colors duration-300"
              >
                <Facebook size={18} />
              </a>
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground hover:bg-brand-purple hover:text-white transition-colors duration-300"
              >
                <Twitter size={18} />
              </a>
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground hover:bg-brand-purple hover:text-white transition-colors duration-300"
              >
                <Instagram size={18} />
              </a>
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground hover:bg-brand-purple hover:text-white transition-colors duration-300"
              >
                <Linkedin size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="font-semibold mb-6">Quick Links</h5>
            <ul className="space-y-3">
              <li><Link to="/courses" className="text-muted-foreground hover:text-brand-purple transition-colors">All Courses</Link></li>
              <li><Link to="/pricing" className="text-muted-foreground hover:text-brand-purple transition-colors">Pricing Plans</Link></li>
              <li><Link to="/about" className="text-muted-foreground hover:text-brand-purple transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="text-muted-foreground hover:text-brand-purple transition-colors">Contact Us</Link></li>
              <li><Link to="/testimonials" className="text-muted-foreground hover:text-brand-purple transition-colors">Testimonials</Link></li>
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h5 className="font-semibold mb-6">Legal</h5>
            <ul className="space-y-3">
              <li><Link to="/legal/terms" className="text-muted-foreground hover:text-brand-purple transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/legal/privacy" className="text-muted-foreground hover:text-brand-purple transition-colors">Privacy Policy</Link></li>
              <li><Link to="/legal/refund" className="text-muted-foreground hover:text-brand-purple transition-colors">Refund Policy</Link></li>
              <li><Link to="/faq" className="text-muted-foreground hover:text-brand-purple transition-colors">FAQs</Link></li>
              <li><Link to="/support" className="text-muted-foreground hover:text-brand-purple transition-colors">Support Center</Link></li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h5 className="font-semibold mb-6">Contact Us</h5>
            <ul className="space-y-4">
              <li className="flex items-center">
                <Mail size={18} className="text-brand-purple mr-3" />
                <a href="mailto:info@techlearn.com" className="text-muted-foreground hover:text-brand-purple transition-colors">
                  info@techlearn.com
                </a>
              </li>
              <li className="flex items-center">
                <Phone size={18} className="text-brand-purple mr-3" />
                <a href="tel:+11234567890" className="text-muted-foreground hover:text-brand-purple transition-colors">
                  +1 (123) 456-7890
                </a>
              </li>
              <li className="flex items-start">
                <MapPin size={18} className="text-brand-purple mr-3 mt-1" />
                <span className="text-muted-foreground">
                  794 McAllister Street<br />
                  San Francisco, CA 94102
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="bg-secondary rounded-xl p-6 mb-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h4 className="text-xl font-semibold mb-2">Subscribe to Our Newsletter</h4>
              <p className="text-muted-foreground">Get the latest updates on new courses and special offers</p>
            </div>
            <div className="w-full md:w-auto">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="Your email address"
                  className="min-w-[260px] px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition"
                />
                <button className="btn-primary whitespace-nowrap">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-100 pt-8 mt-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <p className="text-muted-foreground text-sm text-center md:text-left mb-4 md:mb-0">
              © {new Date().getFullYear()} TechLearn. All rights reserved.
            </p>
            <p className="text-muted-foreground text-sm flex items-center">
              Made with <Heart size={14} className="text-brand-purple mx-1" /> by TechLearn Team
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
