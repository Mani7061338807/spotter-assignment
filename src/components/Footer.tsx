import React from "react";

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-100 border-t border-gray-200">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-semibold text-gray-800 mb-4">Flights</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="#" className="hover:text-blue-600">
                  Flight status
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Refund protection
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Travel guides
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Help center
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="#" className="hover:text-blue-600">
                  About us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Careers
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Press
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Investor relations
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 mb-4">
              Terms & policies
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="#" className="hover:text-blue-600">
                  Privacy policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Terms of use
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Cookie policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Cookie preferences
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 mb-4">Help</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="#" className="hover:text-blue-600">
                  Support
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Cancel flight
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Refunds
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-600">
                  Customer service
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>© 2023 Flight Search. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
