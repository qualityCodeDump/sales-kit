import type { ToolSeoContent } from './types';

export const TOOL_SEO_DATA: Record<string, ToolSeoContent> = {
  'upi-qr': {
    about:
      'Create a scannable UPI QR code with a pre-filled rupee amount and optional payment note for fast collections across India. Whether you run a kirana store, clinic, tutoring class, freelance service, or field sales route, customers can scan the code with Google Pay, PhonePe, Paytm, BHIM, or any NPCI-compliant UPI app without typing your UPI ID or guessing the bill total. Everything runs locally inside your browser using the standard upi://pay intent format, so there is no signup, no transaction fee, and no backend server touching your banking details. SalesKit does not process, hold, or verify payments; money goes directly from your customer to your bank account through their UPI app. After the first load, the generator works completely offline, making it reliable at trade fairs, delivery doorsteps, and weak-signal shops. You can save up to five recent payees on your device, download crisp 1024px PNG or vector SVG files for printing on counter stands or invoices, copy the UPI intent link directly, or share the QR image via your phone share sheet without ever exposing customer data.',
    howToUse: [
      'Enter your UPI ID (VPA) and payee name exactly as registered with your bank.',
      'Add an optional rupee amount (formatted cleanly to two decimals) and a short bill note.',
      'Tap Generate UPI QR to preview the scannable code immediately.',
      'Download the 1024px PNG or SVG for printing, copy the link, or share it directly with your customer.',
    ],
    faqs: [
      {
        question: 'Does this UPI QR generator charge any fee or require a login?',
        answer:
          'No. It is completely free, needs no signup or KYC, and never deducts commissions. Funds transfer directly through your customer’s UPI app to your bank account.',
      },
      {
        question: 'Which UPI apps can scan the generated QR code?',
        answer:
          'Any NPCI-compliant UPI app supports the standard upi://pay link, including Google Pay, PhonePe, Paytm, BHIM, Amazon Pay, and bank mobile apps.',
      },
      {
        question: 'Can I generate a QR code without fixing the amount?',
        answer:
          'Yes. Leave the amount field blank for an open counter QR where the customer enters the amount manually, or fill in a fixed bill amount to reduce typing mistakes.',
      },
      {
        question: 'Does SalesKit verify whether a customer paid me?',
        answer:
          'No. SalesKit only generates the payment intent link and QR image locally on your device. Always confirm receipt in your own UPI app or bank SMS.',
      },
    ],
  },
  'wa-link': {
    about:
      'Build clean wa.me click-to-chat WhatsApp links with optional pre-filled messages in seconds. Indian sales reps, D2C sellers, service providers, and local businesses often lose leads when prospects have to save a ten-digit phone number before starting a chat. A direct WhatsApp link removes that friction so customers can tap once from an Instagram bio, Google Business profile, invoice PDF, website button, or printed flyer and open a ready-to-send message with you. This generator automatically cleans spaces and dashes, defaults Indian numbers to country code +91 when no plus sign is entered, and safely URL-encodes spaces, symbols, and multi-line notes. You can also open the built-in Message Template Manager picker to drop in any of 30 English or Hindi sales templates with merge fields like name, company, and amount. Everything runs locally in your browser with zero signup and zero network requests, keeps your recent numbers private on your own device, and includes an optional QR code download so offline brochures and store displays can launch WhatsApp conversations immediately.',
    howToUse: [
      'Select a country code (defaults to +91 for India) and enter the WhatsApp phone number.',
      'Type an optional pre-filled message or tap Pick template to insert an English or Hindi message.',
      'Tap Generate WhatsApp Link to create the wa.me URL and optional QR code.',
      'Open the chat directly, copy the link for bios and websites, or download the 1024px QR PNG.',
    ],
    faqs: [
      {
        question: 'Do I need to add +91 for Indian WhatsApp numbers?',
        answer:
          'No. If you enter a 10-digit Indian mobile number without a leading plus sign, the selected default country code (+91) is prepended automatically.',
      },
      {
        question: 'Is my phone number or message uploaded anywhere?',
        answer:
          'No. The wa.me link and optional QR code are built purely in your browser. Recent numbers stay stored only in your device’s local browser storage.',
      },
      {
        question: 'Can I share a WhatsApp link without a pre-filled message?',
        answer:
          'Yes. Leaving the message box empty produces a clean https://wa.me/<digits> link that opens a blank chat directly with that number.',
      },
      {
        question: 'Can I reuse saved message templates inside the link builder?',
        answer:
          'Yes. Tap Pick template to choose from 30 built-in English and Hindi templates or your own saved custom templates with automatic merge fields.',
      },
    ],
  },
  templates: {
    about:
      'Store, customize, and reuse WhatsApp sales message templates without leaving your browser or paying for a CRM. Sales teams, shop owners, and freelancers in India send the same follow-ups every day: payment reminders, order confirmations, shipping updates, appointment notices, quotes, and support replies. Typing them repeatedly wastes time and causes inconsistent pricing or missed order details. Message Template Manager ships with 30 ready-to-use bilingual built-in templates written in both English and genuine Hindi (Devanagari), organized across nine practical categories including Payments, Orders, Shipping, Appointments, Travel, Billing, Loyalty, Account, and Support. Single-brace tokens such as {name}, {company}, {amount}, and {order_id} let you personalize any draft cleanly before sending. You can also create, edit, duplicate, and delete your own custom templates stored privately in your browser’s IndexedDB database with full undo support. No account, no cloud sync, and no subscription is required, and it works offline once loaded. When a template is ready, tap to send it straight into the WhatsApp Link Generator with the message body pre-filled.',
    howToUse: [
      'Browse the 30 built-in templates by category or search keyword, and toggle between EN and हिंदी anytime.',
      'Tap New template to save your own custom reply with placeholders like {name} or {amount}.',
      'Copy a template directly to your clipboard or edit/delete custom entries stored locally.',
      'Send any template straight into the WhatsApp Link Generator to build a ready-to-share wa.me link.',
    ],
    faqs: [
      {
        question: 'Do the built-in templates include both English and Hindi?',
        answer:
          'Yes. All 30 built-in business templates include matching English and Devanagari Hindi versions sharing identical placeholder tokens, and your language choice is remembered on your device.',
      },
      {
        question: 'Are my custom templates saved privately on my device?',
        answer:
          'Yes. Custom templates are stored locally in IndexedDB inside your browser. There is no account or cloud upload, and you can export a JSON backup from Settings.',
      },
      {
        question: 'Can I edit or delete the 30 built-in templates?',
        answer:
          'Built-in templates remain clean as references, while you can create unlimited custom copies with your own wording, brand tone, or local language.',
      },
      {
        question: 'Does this tool send bulk WhatsApp messages automatically?',
        answer:
          'No. It helps you organize, copy, and open individual pre-filled WhatsApp messages safely through wa.me links without violating WhatsApp rules.',
      },
    ],
  },
  'qr-generator': {
    about:
      'Generate crisp, high-resolution QR codes for plain text, website URLs, Wi-Fi networks, phone numbers, and email addresses right inside your browser. Indian cafes, clinics, coaching centers, retail shops, and event stalls frequently need reliable QR codes for guest Wi-Fi posters, menu links, Google review pages, or direct callback stickers without watermarked free tiers or expiring redirect links. Every QR code created here is static and encodes your exact data directly inside the image—so it never expires, tracks scans, or depends on any third-party server staying online. Special Wi-Fi characters are properly escaped according to the standard WIFI: format, URLs automatically gain https:// when omitted, phone links strip formatting cleanly without forcing a country code, and mailto links safely encode subjects and message bodies. Choose 256px, 512px, or 1024px export resolution for PNG downloads or download scalable vector SVG for sharp printing at any size. All generation works offline with zero signup, and your five most recent QR codes stay saved privately on your device.',
    howToUse: [
      'Choose one of five modes: Text, URL, Wi-Fi, Phone, or Email.',
      'Fill in the required fields (for example, SSID and password for Wi-Fi, or recipient for Email).',
      'Pick an export size (256, 512, or 1024px) for PNG output—SVG is infinitely scalable.',
      'Download the PNG or SVG, copy the encoded payload string, or share it using your device share sheet.',
    ],
    faqs: [
      {
        question: 'Do QR codes created here expire or track who scans them?',
        answer:
          'No. These are static QR codes that encode your text, URL, Wi-Fi, phone, or email directly inside the pattern. There are no redirect servers, scan limits, or expiry dates.',
      },
      {
        question: 'Is my Wi-Fi password sent to a server when making a Wi-Fi QR?',
        answer:
          'No. The Wi-Fi QR string is built locally in your browser and never leaves your device. Recent chips display only the network name (SSID), never the password.',
      },
      {
        question: 'Which format is best for printing posters or flyers?',
        answer:
          'Download SVG for professional print designs so edges stay sharp at any size, or choose the 1024px PNG option for fast sharing and office printers.',
      },
      {
        question: 'Does the Phone QR mode automatically add +91?',
        answer:
          'No. It strips non-digit characters while keeping whatever country code or local digits you entered, supporting both Indian and international phone numbers.',
      },
    ],
  },
  vcard: {
    about:
      'Build standard vCard 3.0 digital business card files (.vcf) and matching contact QR codes so prospects can save your details into their phone contacts with a single scan. Whether you meet buyers at trade exhibitions, client visits, property showings, or retail counters across India, handing over a scannable vCard eliminates spelling mistakes in names, emails, company titles, and mobile numbers. This generator outputs RFC 2426 compliant vCard 3.0 data with proper CRLF line endings and escaped punctuation so files import reliably on Android phones, iPhones, Outlook, and Google Contacts. The QR code encodes the exact byte-identical string used by the downloadable .vcf file, ensuring both offline sharing methods behave consistently. All eight fields start clean with helpful examples—never silently leaking old profile drafts—and your five most recent cards stay accessible in a quick strip on your device. Everything runs 100% locally in your browser with zero signup, works offline after the first load, and offers a one-tap Create Business Card button to turn those exact fields into a printable PNG card.',
    howToUse: [
      'Enter the required Full name plus any optional company, title, phone, email, website, address, or note.',
      'Tap Generate vCard & QR to build the RFC-compliant contact payload and scannable QR code.',
      'Download the .vcf file, 1024px PNG, or SVG, copy the raw vCard text, or share directly.',
      'Optionally tap Create Business Card to carry all eight fields straight into the printable PNG card generator.',
    ],
    faqs: [
      {
        question: 'Will the .vcf file work on both Android and iPhone?',
        answer:
          'Yes. The generated vCard 3.0 file uses strict CRLF line endings and proper character escaping for broad compatibility across iOS Contacts, Android Contacts, Google Contacts, and Outlook.',
      },
      {
        question: 'What is the difference between vCard Generator and Business Card Generator?',
        answer:
          'vCard Generator creates a raw .vcf file and standalone QR code for importing contacts. Business Card Generator takes those same details and lays them out onto a printable 1600×1000 PNG visiting card with an embedded QR code.',
      },
      {
        question: 'Does the tool store or upload my contact details?',
        answer:
          'No. Everything executes locally inside your browser. Your five most recent cards stay only in your device storage and can be cleared anytime from Settings.',
      },
      {
        question: 'Do I have to fill all eight fields?',
        answer:
          'No. Only Full name is required. Any optional field you leave blank is omitted cleanly from both the .vcf file and the QR code.',
      },
    ],
  },
  'business-card': {
    about:
      'Design and download a crisp, print-ready 1600×1000 PNG digital business card with an embedded vCard QR code—completely free and offline. Built for Indian founders, sales executives, consultants, real estate agents, and freelancers who want a clean, minimalist visiting card ready for WhatsApp sharing, email signatures, or local print shops without fighting bloated design software or watermarks. The card pairs subtle topographic contour lines with bold stacked uppercase typography for your name, a clean arrow and job title, a framed 260×260 vCard QR code on the right, and right-aligned phone, email, and address lines at the bottom corner. Your company name, website, and note are encoded right inside the scannable QR code so the printed front stays uncluttered. Both the live preview and final PNG download share one exact layout engine so spacing and alignment match pixel for pixel with zero cropping. All rendering happens strictly inside your browser with zero signup, no account, and no data uploaded to any server. You can also jump here directly from the vCard Generator with all eight fields pre-filled.',
    howToUse: [
      'Type your Full name and any optional job title, company, phone, email, website, address, or note.',
      'Check the live 16:10 card preview as it updates cleanly without cropping or overlap.',
      'Tap Download PNG (1600×1000) to save a high-resolution visiting card image directly to your device.',
      'Use Copy vCard to grab the raw contact string or Share to send the card image through supported mobile apps.',
    ],
    faqs: [
      {
        question: 'Why does my company name not appear on the front of the card?',
        answer:
          'The minimalist front layout keeps focus on your name, role, contact details, and QR code. Your company name, website, and note are still embedded inside the vCard QR code when someone scans it.',
      },
      {
        question: 'Is the PNG resolution good enough for printing or WhatsApp?',
        answer:
          'Yes. Exporting at 1600×1000 pixels (16:10 landscape) produces sharp text and a crisp, scannable QR code ideal for WhatsApp forwarding, digital screens, and standard visiting card printing.',
      },
      {
        question: 'Can I bring details directly from the vCard Generator?',
        answer:
          'Yes. Fill out your contact inside vCard Generator and tap Create Business Card to open this tool with all eight fields populated automatically.',
      },
      {
        question: 'Does this generator save or upload my personal contact card?',
        answer:
          'No. Card rendering runs entirely inside your browser, leaves zero drafts or personal defaults behind on reload, and works offline after the first visit.',
      },
    ],
  },
};
