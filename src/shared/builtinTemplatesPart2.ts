import type { BuiltinTemplate } from './builtinTemplates';

export const BUILTIN_TEMPLATES_PART_2: BuiltinTemplate[] = [
  {
    id: 'builtin-16',
    kind: 'builtin',
    name: 'Medical appointment',
    category: 'Appointments',
    body_en:
      'Hi {name},\n\nYour appointment at {hospital_name} has been confirmed with Dr. {doctor_name} on {appointment_date} at {appointment_time}.\n\nPlease arrive 10 minutes before your scheduled appointment.',
    body_hi:
      'नमस्ते {name},\n\n{hospital_name} में डॉ. {doctor_name} के साथ आपका अपॉइंटमेंट {appointment_date} को {appointment_time} बजे कन्फर्म हो गया है।\n\nकृपया निर्धारित समय से 10 मिनट पहले पहुंचें।',
  },
  {
    id: 'builtin-17',
    kind: 'builtin',
    name: 'Clinic reminder',
    category: 'Appointments',
    body_en:
      'Hi {name},\n\nThis is a reminder about your upcoming appointment with Dr. {doctor_name} tomorrow at {appointment_time}.\n\nPlease reply to confirm or reschedule your appointment.',
    body_hi:
      'नमस्ते {name},\n\nयह कल {appointment_time} बजे डॉ. {doctor_name} के साथ आपके आगामी अपॉइंटमेंट का अनुस्मारक है।\n\nकृपया उत्तर देकर पुष्टि करें या अपॉइंटमेंट पुनः निर्धारित करें।',
  },
  {
    id: 'builtin-18',
    kind: 'builtin',
    name: 'Salon/Spa reminder',
    category: 'Appointments',
    body_en:
      'Hi {name},\n\nThis is a reminder about your upcoming appointment at {company} on {appointment_date} at {appointment_time}.\n\nPlease contact us if you need to make any changes.',
    body_hi:
      'नमस्ते {name},\n\nयह {company} में {appointment_date} को {appointment_time} बजे आपके आगामी अपॉइंटमेंट का अनुस्मारक है।\n\nकिसी भी बदलाव के लिए कृपया हमसे संपर्क करें।',
  },
  {
    id: 'builtin-19',
    kind: 'builtin',
    name: 'Service cancelled',
    category: 'Appointments',
    body_en:
      'Dear {name},\n\nYour booking for {service_name} on {date} has been cancelled as requested. If this was a mistake, please reply to our team.',
    body_hi:
      'प्रिय {name},\n\nआपके अनुरोध के अनुसार {date} को {service_name} की आपकी बुकिंग रद्द कर दी गई है। यदि यह गलती से हुआ है, तो कृपया हमारी टीम को उत्तर दें।',
  },
  {
    id: 'builtin-20',
    kind: 'builtin',
    name: 'Event ticket confirmed',
    category: 'Orders',
    body_en:
      'Hi {name},\n\nYour booking for {movie_name} has been confirmed!\nDate: {date}\nTime: {time}\nVenue: {venue}\nTickets: {ticket_count}\nSeat details: {seat_details}\n\nPlease present your ticket at the venue for entry. Thank you for booking with {company}.',
    body_hi:
      'नमस्ते {name},\n\n{movie_name} के लिए आपकी बुकिंग कन्फर्म हो गई है!\nतिथि: {date}\nसमय: {time}\nस्थान: {venue}\nटिकट संख्या: {ticket_count}\nसीट विवरण: {seat_details}\n\nकृपया प्रवेश के लिए स्थान पर अपना टिकट दिखाएं। {company} के साथ बुकिंग करने के लिए धन्यवाद।',
  },
  {
    id: 'builtin-21',
    kind: 'builtin',
    name: 'Food order confirmed',
    category: 'Orders',
    body_en:
      'Hi {name},\n\n{restaurant_name} has accepted your order {order_id}.\nOrder total: {currency} {amount}\nEstimated delivery time: {delivery_time}\nDelivery address: {delivery_address}\n\nWe will notify you when it is on the way.',
    body_hi:
      'नमस्ते {name},\n\n{restaurant_name} ने आपका ऑर्डर {order_id} स्वीकार कर लिया है।\nकुल राशि: {currency} {amount}\nअनुमानित डिलीवरी समय: {delivery_time}\nडिलीवरी पता: {delivery_address}\n\nऑर्डर निकलने पर हम आपको सूचित करेंगे।',
  },
  {
    id: 'builtin-22',
    kind: 'builtin',
    name: 'Delivery partner assigned',
    category: 'Shipping',
    body_en:
      'Hi {name},\n\nA delivery partner has been assigned to your order {order_id}. It has been picked up from {restaurant_name} and is on its way to your delivery address.',
    body_hi:
      'नमस्ते {name},\n\nआपके ऑर्डर {order_id} के लिए डिलीवरी पार्टनर नियुक्त कर दिया गया है। इसे {restaurant_name} से पिकअप कर लिया गया है और यह आपके पते की ओर आ रहा है।',
  },
  {
    id: 'builtin-23',
    kind: 'builtin',
    name: 'Maintenance alert',
    category: 'Account',
    body_en:
      'Hi {name},\n\nScheduled maintenance for {service_name} is planned on {maintenance_date} between {start_time} and {end_time}.\n\nDuring this period, you may experience temporary service interruptions. We apologize for any inconvenience.',
    body_hi:
      'नमस्ते {name},\n\n{service_name} के लिए निर्धारित रखरखाव {maintenance_date} को {start_time} से {end_time} के बीच किया जाएगा।\n\nइस अवधि में सेवा में अस्थायी बाधा आ सकती है। असुविधा के लिए हमें खेद है।',
  },
  {
    id: 'builtin-24',
    kind: 'builtin',
    name: 'Profile updated',
    category: 'Account',
    body_en:
      'Hi {name},\n\nThe {updated_field} associated with your account {account_id} was successfully updated on {update_date} at {update_time}.\n\nIf you did not make this change, please contact our support team immediately.',
    body_hi:
      'नमस्ते {name},\n\nआपके खाते {account_id} से जुड़ा {updated_field} {update_date} को {update_time} बजे सफलतापूर्वक अपडेट किया गया।\n\nयदि आपने यह बदलाव नहीं किया है, तो कृपया तुरंत हमारी सहायता टीम से संपर्क करें।',
  },
  {
    id: 'builtin-25',
    kind: 'builtin',
    name: 'Pending payment alert',
    category: 'Billing',
    body_en:
      'Hi {name},\n\nYour payment for invoice {invoice_id} is still pending.\nInvoice amount: {currency} {amount}\nDue date: {due_date}\nAccount reference: {account_id}\n\nPlease review your invoice and complete the payment at your earliest.',
    body_hi:
      'नमस्ते {name},\n\nइनवॉइस {invoice_id} का आपका भुगतान अभी लंबित है।\nइनवॉइस राशि: {currency} {amount}\nदेय तिथि: {due_date}\nखाता संदर्भ: {account_id}\n\nकृपया इनवॉइस की जांच करें और जल्द से जल्द भुगतान पूरा करें।',
  },
  {
    id: 'builtin-26',
    kind: 'builtin',
    name: 'Payment reminder',
    category: 'Billing',
    body_en:
      'Hi {name},\n\nThis is a gentle reminder that your payment for {service_name} is due on {due_date}.\nAmount due: {currency} {amount}\nInvoice reference: {invoice_id}\nAccount reference: {account_id}\n\nPlease complete the payment on time to avoid interruption.',
    body_hi:
      'नमस्ते {name},\n\nयह एक विनम्र अनुस्मारक है कि {service_name} के लिए आपका भुगतान {due_date} को देय है।\nदेय राशि: {currency} {amount}\nइनवॉइस संदर्भ: {invoice_id}\nखाता संदर्भ: {account_id}\n\nसेवा में बाधा से बचने के लिए कृपया समय पर भुगतान करें।',
  },
  {
    id: 'builtin-27',
    kind: 'builtin',
    name: 'Loyalty points credited',
    category: 'Loyalty',
    body_en:
      'Hi {name},\n\n{points_earned} loyalty points have been credited to your account following transaction {transaction_id}.\nUpdated points balance: {total_points}\n\nThank you for staying with us!',
    body_hi:
      'नमस्ते {name},\n\nलेन-देन {transaction_id} के बाद आपके खाते में {points_earned} लॉयल्टी पॉइंट्स जोड़े गए हैं।\nनया पॉइंट्स बैलेंस: {total_points}\n\nहमारे साथ जुड़े रहने के लिए धन्यवाद!',
  },
  {
    id: 'builtin-28',
    kind: 'builtin',
    name: 'Loyalty points expiring',
    category: 'Loyalty',
    body_en:
      'Hi {name},\n\nThis is an update about your loyalty points balance. {expiring_points} points in your account are scheduled to expire on {expiry_date}.\nCurrent points balance: {total_points}\n\nRedeem them before they expire!',
    body_hi:
      'नमस्ते {name},\n\nयह आपके लॉयल्टी पॉइंट्स बैलेंस से जुड़ा अपडेट है। आपके खाते के {expiring_points} पॉइंट्स {expiry_date} को समाप्त होने वाले हैं।\nवर्तमान पॉइंट्स बैलेंस: {total_points}\n\nसमाप्त होने से पहले उनका उपयोग करें!',
  },
  {
    id: 'builtin-29',
    kind: 'builtin',
    name: 'Support ticket created',
    category: 'Support',
    body_en:
      'Hi {name},\n\nWe have received your support request and created a ticket.\nTicket ID: {ticket_id}\nSubject: {request_subject}\nSubmitted on: {submission_date}\nExpected response: {response_time}\n\nOur support team will review your request and get back to you shortly.',
    body_hi:
      'नमस्ते {name},\n\nहमें आपका सहायता अनुरोध प्राप्त हो गया है और एक टिकट बना दिया गया है।\nटिकट आईडी: {ticket_id}\nविषय: {request_subject}\nजमा करने की तिथि: {submission_date}\nअनुमानित उत्तर समय: {response_time}\n\nहमारी सहायता टीम इसकी समीक्षा करके जल्द आपसे संपर्क करेगी।',
  },
  {
    id: 'builtin-30',
    kind: 'builtin',
    name: 'Support ticket resolved',
    category: 'Support',
    body_en:
      'Hi {name},\n\nYour support request {ticket_id} regarding {request_subject} has been marked as resolved on {resolution_date}.\n\nIf the issue persists or you need further help, reply to this message anytime.',
    body_hi:
      'नमस्ते {name},\n\n{request_subject} से जुड़ा आपका सहायता अनुरोध {ticket_id} {resolution_date} को हल कर दिया गया है।\n\nयदि समस्या बनी रहती है या आपको और सहायता चाहिए, तो कभी भी इस संदेश का उत्तर दें।',
  },
];
