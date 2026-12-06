import React from "react";
import Link from "next/link";
import {
  FaFacebookF as Facebook,
  FaTwitter as Twitter,
  FaLinkedinIn as Linkedin,
  FaInstagram as Instagram,
} from "react-icons/fa";
const Footer = () => {
  return (
    <footer className="bg-slate-950 text-gray-300 pt-12 pb-8 border-t border-slate-800">

      <div className="max-w-7xl mx-auto px-4">
        {/* Why MakeMyTour Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div>
            <h3 className="text-xl font-bold mb-4">Why MakeMyTour?</h3>
            <p className="text-sm leading-relaxed">
              Established in 2000, MakeMyTour has since positioned itself as one
              of the leading companies, providing great offers, competitive
              airfares, exclusive discounts, and a seamless online booking
              experience.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4">
              Booking Flights with MakeMyTour
            </h3>
            <p className="text-sm leading-relaxed">
              Book your flights tickets with India's leading flight booking
              company. Get best deals on flights, train tickets, buses, hotels
              and holiday packages.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4">
              Domestic Flights with MakeMyTour
            </h3>
            <p className="text-sm leading-relaxed">
              MakeMyTour is India's leading player for flight bookings. With the
              cheapest fare guarantee, experience great value at the lowest
              price.
            </p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div>
            <h4 className="font-semibold mb-3">ABOUT THE SITE</h4>
            <ul className="text-sm space-y-2">
              <li>
                <a href="#" className="hover:text-white">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Investor Relations
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Careers
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">POPULAR HOTELS</h4>
            <ul className="text-sm space-y-2">
              <li>
                <a href="#" className="hover:text-white">
                  Hotels in Delhi
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Hotels in Mumbai
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Hotels in Goa
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-white">QUICK LINKS</h4>
            <ul className="text-sm space-y-2">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Flights &amp; Hotels
                </Link>
              </li>
              <li>
                <Link href="/flight-status" className="hover:text-white transition-colors">
                  Live Flight Status
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-white transition-colors">
                  My Trips &amp; Refunds
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">IMPORTANT LINKS</h4>
            <ul className="text-sm space-y-2">
              <li>
                <a href="#" className="hover:text-white">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Terms & Conditions
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  User Agreement
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Social Links & Copyright */}
        <div className="border-t border-gray-700 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex space-x-6 mb-4 md:mb-0">
              <a href="#" className="hover:text-white">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-white">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-white">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-white">
                <Facebook className="w-5 h-5" />
              </a>
            </div>
            <p className="text-sm">
              © 2024 MakeMyTour PVT. LTD. All rights reserved
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
