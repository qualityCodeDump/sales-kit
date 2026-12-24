import type { BuiltinTemplate } from './builtinTemplates';

export const BUILTIN_TEMPLATES_PART_1: BuiltinTemplate[] = [
  {
    id: 'builtin-01',
    kind: 'builtin',
    name: 'Login verification OTP',
    category: 'Account',
    body_en:
      'Your verification code is {code}. For your security, do not share this code with anyone.',
    body_hi:
      'आपका सत्यापन कोड {code} है। अपनी सुरक्षा के लिए इस कोड को किसी के साथ साझा न करें।',
  },
  {
    id: 'builtin-02',
    kind: 'builtin',
    name: 'Password reset link',
    category: 'Account',
    body_en:
      'Hi {name},\n\nWe received a request to reset the password for your {account_name} account. This link will expire in {expiry_time}. Please reset your password securely using your account link.',
    body_hi:
      'नमस्ते {name},\n\nहमें आपके {account_name} खाते का पासवर्ड रीसेट करने का अनुरोध मिला है। यह लिंक {expiry_time} में समाप्त हो जाएगा। कृपया अपने खाते के लिंक से पासवर्ड सुरक्षित रूप से रीसेट करें।',
  },
  {
    id: 'builtin-03',
    kind: 'builtin',
    name: 'Payment successful',
    category: 'Payments',
    body_en:
      'Hi {name},\n\nYour payment of {currency} {amount} has been successfully processed.\nTransaction ID: {transaction_id}\nPayment date: {payment_date}\nAccount balance: {account_balance}\n\nIf you did not authorize this transaction, please contact our support team immediately.',
    body_hi:
      'नमस्ते {name},\n\nआपका {currency} {amount} का भुगतान सफलतापूर्वक पूरा हो गया है।\nलेन-देन आईडी: {transaction_id}\nभुगतान तिथि: {payment_date}\nखाता शेष: {account_balance}\n\nयदि आपने यह लेन-देन नहीं किया है, तो कृपया तुरंत हमारी सहायता टीम से संपर्क करें।',
  },
  {
    id: 'builtin-04',
    kind: 'builtin',
    name: 'Payment failed alert',
    category: 'Payments',
    body_en:
      'Hi {name},\n\nYour payment of {currency} {amount} for order {order_id} could not be processed due to {failure_reason}.\n\nPlease retry the payment or reply to this message for help.',
    body_hi:
      'नमस्ते {name},\n\nऑर्डर {order_id} के लिए आपका {currency} {amount} का भुगतान {failure_reason} के कारण पूरा नहीं हो सका।\n\nकृपया पुनः भुगतान का प्रयास करें या सहायता के लिए इस संदेश का उत्तर दें।',
  },
  {
    id: 'builtin-05',
    kind: 'builtin',
    name: 'Order confirmation',
    category: 'Orders',
    body_en:
      'Hi {name},\n\nYour order {order_id} has been confirmed!\nOrder date: {order_date}\nOrder total: {currency} {amount}\nPayment status: {payment_status}\n\nWe will notify you when your order is dispatched. Thank you for shopping with us!',
    body_hi:
      'नमस्ते {name},\n\nआपका ऑर्डर {order_id} कन्फर्म हो गया है!\nऑर्डर तिथि: {order_date}\nकुल राशि: {currency} {amount}\nभुगतान स्थिति: {payment_status}\n\nऑर्डर डिस्पैच होने पर हम आपको सूचित करेंगे। हमारे साथ खरीदारी करने के लिए धन्यवाद!',
  },
  {
    id: 'builtin-06',
    kind: 'builtin',
    name: 'Order dispatched',
    category: 'Shipping',
    body_en:
      'Hi {name},\n\nYour order {order_id} has been dispatched and handed over to our delivery partner.\nTracking ID: {tracking_id}\nEstimated delivery: {delivery_date}\n\nWe will keep you updated until it arrives.',
    body_hi:
      'नमस्ते {name},\n\nआपका ऑर्डर {order_id} डिस्पैच कर दिया गया है और हमारे डिलीवरी पार्टनर को सौंप दिया गया है।\nट्रैकिंग आईडी: {tracking_id}\nअनुमानित डिलीवरी: {delivery_date}\n\nपहुंचने तक हम आपको अपडेट देते रहेंगे।',
  },
  {
    id: 'builtin-07',
    kind: 'builtin',
    name: 'Out for delivery (order)',
    category: 'Shipping',
    body_en:
      'Hi {name},\n\nYour order {order_id} is out for delivery and is expected to arrive today, {delivery_date}.\n\nPlease ensure someone is available at the delivery address to receive the package.',
    body_hi:
      'नमस्ते {name},\n\nआपका ऑर्डर {order_id} डिलीवरी के लिए निकल चुका है और आज {delivery_date} को पहुंचने की उम्मीद है।\n\nकृपया पैकेज प्राप्त करने के लिए डिलीवरी पते पर किसी की उपलब्धता सुनिश्चित करें।',
  },
  {
    id: 'builtin-08',
    kind: 'builtin',
    name: 'Order delivered',
    category: 'Shipping',
    body_en:
      'Delivered: Your {company} package with {item_quantity} items from order {order_id} was successfully delivered.\n\nPlease reply to confirm you received everything in good condition.',
    body_hi:
      'डिलीवर हुआ: ऑर्डर {order_id} से {item_quantity} आइटम वाला आपका {company} पैकेज सफलतापूर्वक डिलीवर कर दिया गया है।\n\nकृपया उत्तर देकर पुष्टि करें कि आपको सब कुछ सही स्थिति में मिल गया है।',
  },
  {
    id: 'builtin-09',
    kind: 'builtin',
    name: 'Refund confirmation',
    category: 'Payments',
    body_en:
      'Refund credited!\n\nA refund of {currency} {amount} against your order {order_id} has been credited to your bank account, card, or UPI handle.\n\nThis should reflect in your statement. Reference number: {reference_number}. Please contact your bank with this reference if you do not see the credit.',
    body_hi:
      'रिफंड जमा हो गया!\n\nआपके ऑर्डर {order_id} के लिए {currency} {amount} का रिफंड आपके बैंक खाते, कार्ड या यूपीआई में जमा कर दिया गया है।\n\nयह आपके स्टेटमेंट में दिख जाएगा। संदर्भ संख्या: {reference_number}। यदि राशि न दिखे तो कृपया इस संदर्भ संख्या के साथ अपने बैंक से संपर्क करें।',
  },
  {
    id: 'builtin-10',
    kind: 'builtin',
    name: 'Courier out for delivery',
    category: 'Shipping',
    body_en:
      'Hi {name},\n\nPackage {tracking_id} is out for delivery today. Expected arrival: {delivery_window}.\n\nPlease keep your phone reachable for the delivery partner.',
    body_hi:
      'नमस्ते {name},\n\nपैकेज {tracking_id} आज डिलीवरी के लिए निकल चुका है। अनुमानित समय: {delivery_window}।\n\nकृपया डिलीवरी पार्टनर के कॉल के लिए अपना फोन उपलब्ध रखें।',
  },
  {
    id: 'builtin-11',
    kind: 'builtin',
    name: 'Failed delivery attempt',
    category: 'Shipping',
    body_en:
      'Hi {name},\n\nWe attempted to deliver your shipment {tracking_id} on {attempt_date} at {attempt_time}, but the delivery could not be completed due to {failure_reason}.\n\nPlease reply with a convenient time to reschedule delivery.',
    body_hi:
      'नमस्ते {name},\n\nहमने {attempt_date} को {attempt_time} बजे आपका शिपमेंट {tracking_id} डिलीवर करने का प्रयास किया, लेकिन {failure_reason} के कारण डिलीवरी पूरी नहीं हो सकी।\n\nकृपया दोबारा डिलीवरी शेड्यूल करने के लिए सुविधाजनक समय लिखकर उत्तर दें।',
  },
  {
    id: 'builtin-12',
    kind: 'builtin',
    name: 'Flight booking confirmed',
    category: 'Travel',
    body_en:
      'Hi {name},\n\nYour flight booking with {company} has been confirmed!\nBooking reference: {booking_id}\nAirline: {airline_name}\nFlight number: {flight_number}\nDeparture date: {departure_date}\nDeparture time: {departure_time}\nFrom: {departure_airport}\nTo: {arrival_airport}\n\nHave a pleasant journey!',
    body_hi:
      'नमस्ते {name},\n\n{company} के साथ आपकी फ्लाइट बुकिंग कन्फर्म हो गई है!\nबुकिंग संदर्भ: {booking_id}\nएयरलाइन: {airline_name}\nफ्लाइट संख्या: {flight_number}\nप्रस्थान तिथि: {departure_date}\nप्रस्थान समय: {departure_time}\nप्रस्थान हवाई अड्डा: {departure_airport}\nआगमन हवाई अड्डा: {arrival_airport}\n\nआपकी यात्रा सुखद हो!',
  },
  {
    id: 'builtin-13',
    kind: 'builtin',
    name: 'Train delay update',
    category: 'Travel',
    body_en:
      'Hi {name},\n\nYour train {train_name} ({train_number}) scheduled for {scheduled_time} has been delayed.\nRevised departure time: {revised_time}\nDeparture station: {departure_station}\nPlatform number: {platform_number}\n\nWe apologize for the inconvenience. Please check the latest train status before your journey.',
    body_hi:
      'नमस्ते {name},\n\nआपकी ट्रेन {train_name} ({train_number}), जो {scheduled_time} बजे चलने वाली थी, विलंबित हो गई है।\nसंशोधित प्रस्थान समय: {revised_time}\nप्रस्थान स्टेशन: {departure_station}\nप्लेटफॉर्म संख्या: {platform_number}\n\nअसुविधा के लिए खेद है। कृपया यात्रा से पहले नवीनतम ट्रेन स्थिति जांच लें।',
  },
  {
    id: 'builtin-14',
    kind: 'builtin',
    name: 'Hotel booking confirmed',
    category: 'Travel',
    body_en:
      'Hi {name},\n\nYour reservation at {hotel_name} has been confirmed.\nBooking reference: {booking_id}\nCheck-in: {check_in_date}\nCheck-out: {check_out_date}\nGuests: {guest_count}\nRoom type: {room_type}\n\nReply to this message if you need to modify your reservation.',
    body_hi:
      'नमस्ते {name},\n\n{hotel_name} में आपका आरक्षण कन्फर्म हो गया है।\nबुकिंग संदर्भ: {booking_id}\nचेक-इन: {check_in_date}\nचेक-आउट: {check_out_date}\nअतिथि संख्या: {guest_count}\nकमरे का प्रकार: {room_type}\n\nयदि आपको आरक्षण में बदलाव करना है, तो कृपया इस संदेश का उत्तर दें।',
  },
  {
    id: 'builtin-15',
    kind: 'builtin',
    name: 'Restaurant table booked',
    category: 'Appointments',
    body_en:
      'Hi {name},\n\nYour table reservation at {restaurant_name} has been confirmed.\nReservation ID: {booking_id}\nDate: {appointment_date}\nTime: {appointment_time}\nGuests: {guest_count}\n\nPlease reply or call us if you need to modify your reservation.',
    body_hi:
      'नमस्ते {name},\n\n{restaurant_name} में आपकी टेबल बुकिंग कन्फर्म हो गई है।\nआरक्षण आईडी: {booking_id}\nतिथि: {appointment_date}\nसमय: {appointment_time}\nअतिथि संख्या: {guest_count}\n\nआरक्षण में बदलाव के लिए कृपया उत्तर दें या हमें कॉल करें।',
  },
];
