import { Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY_DETAILS } from '../api/client';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div style={{ maxWidth: 480 }}>
            <h4>{COMPANY_DETAILS.name}</h4>
            <p>
              Professional CCTV camera installation, IP PoE networking, DVR/NVR configuration, and
              24/7 surveillance support across Chavakachcheri and surrounding areas.
            </p>
          </div>
          <div>
            <h4>Contact Details</h4>
            <ul>
              <li>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                    `${COMPANY_DETAILS.address}, Sri Lanka`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Get Google Maps Directions"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <MapPin size={14} />
                  <span>{COMPANY_DETAILS.address} (Directions)</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/94788939927"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Chat on WhatsApp"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Phone size={14} />
                  <span>{COMPANY_DETAILS.phone} (WhatsApp)</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                    COMPANY_DETAILS.email
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Send Email via Gmail"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Mail size={14} />
                  <span>{COMPANY_DETAILS.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            &copy; {new Date().getFullYear()} {COMPANY_DETAILS.name}. All rights reserved.
          </span>
          <span>Powered by React, Express &amp; MySQL</span>
        </div>
      </div>
    </footer>
  );
}
