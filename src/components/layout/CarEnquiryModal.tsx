import { useState, useEffect } from "react";
import { CheckCircle2, X } from "lucide-react";
import { sendContactInquiry } from "@/lib/cars-api";

export interface EnquiryCarSummary {
  id: string;
  name: string;
  images: string[];
  dailyRate: number;
  selectedPlanLabel?: string;
}

interface CarEnquiryModalProps {
  car: EnquiryCarSummary | null;
  onClose: () => void;
  formatPrice: (amountInAed: number) => string;
}

export function CarEnquiryModal({ car, onClose, formatPrice }: CarEnquiryModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    pickupDate: "",
    returnDate: "",
    deliveryLocation: "Al Barsha",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (car) {
      setSubmitted(false);
      setSubmitError(null);
    }
  }, [car?.id]);

  if (!car) return null;

  const firstImage = car.images && car.images.length > 0 ? car.images[0] : "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const planLabel = car.selectedPlanLabel || "DAILY Plan";
      await sendContactInquiry({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        serviceType: `Car Enquiry: ${car.name} (${planLabel})`,
        location: formData.deliveryLocation,
        message: [
          `Vehicle: ${car.name}`,
          `Selected Plan: ${planLabel} (${formatPrice(car.dailyRate)} / day)`,
          `Pickup Date: ${formData.pickupDate}`,
          `Return Date: ${formData.returnDate}`,
          `Delivery Location: ${formData.deliveryLocation}`,
        ].join("\n"),
      });
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(err?.message || "Unable to send inquiry right now. Please try again or contact us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#10121a] rounded-none max-w-md w-full max-h-[92vh] overflow-y-auto text-white shadow-2xl relative border border-neutral-800 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Product First Image at the very top of Enquiry Popup */}
        <div className="relative w-full h-40 sm:h-44 bg-black overflow-hidden border-b border-neutral-800 p-2 flex items-center justify-center">
          {firstImage && (
            <img
              src={firstImage}
              alt={car.name}
              className="w-full h-full object-contain object-center"
            />
          )}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 bg-black/75 hover:bg-black text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close popup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Product Name & Rate Header */}
        <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-neutral-800">
          <h3 className="text-base sm:text-lg font-extrabold uppercase font-poster text-white leading-tight">
            {car.name}
          </h3>
          <p className="text-[11px] text-[#FFE600] font-bold mt-0.5">
            {car.selectedPlanLabel || "DAILY Plan"}: {formatPrice(car.dailyRate)} / day
          </p>
        </div>

        <div className="p-5 sm:p-6">
          {submitted ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#FFE600] mx-auto" />
              <h4 className="font-extrabold text-base text-white">Inquiry Received!</h4>
              <p className="text-xs text-neutral-400">
                Your inquiry has been sent to our concierge desk. We will contact you within 15 minutes to confirm delivery in Dubai.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 px-6 py-2 bg-[#FFE600] text-black font-extrabold text-xs rounded-none cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-300 font-bold mb-1 uppercase text-[10px]">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-none bg-[#141622] border border-neutral-700 text-white focus:outline-none focus:border-[#FFE600]"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-bold mb-1 uppercase text-[10px]">
                  Mobile / WhatsApp Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+971 50 123 4567"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-none bg-[#141622] border border-neutral-700 text-white focus:outline-none focus:border-[#FFE600]"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-bold mb-1 uppercase text-[10px]">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-none bg-[#141622] border border-neutral-700 text-white focus:outline-none focus:border-[#FFE600]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-neutral-300 font-bold mb-1 uppercase text-[10px]">Pickup Date</label>
                  <input
                    type="date"
                    required
                    value={formData.pickupDate}
                    onChange={(e) => setFormData({ ...formData, pickupDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-none bg-[#141622] border border-neutral-700 text-white focus:outline-none focus:border-[#FFE600]"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-bold mb-1 uppercase text-[10px]">Return Date</label>
                  <input
                    type="date"
                    required
                    value={formData.returnDate}
                    onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-none bg-[#141622] border border-neutral-700 text-white focus:outline-none focus:border-[#FFE600]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-bold mb-1 uppercase text-[10px]">
                  Delivery Location in Dubai
                </label>
                <select
                  value={formData.deliveryLocation}
                  onChange={(e) => setFormData({ ...formData, deliveryLocation: e.target.value })}
                  className="w-full px-3 py-2 rounded-none bg-[#141622] border border-neutral-700 text-white focus:outline-none focus:border-[#FFE600]"
                >
                  <option value="Al Barsha">Al Barsha</option>
                </select>
              </div>

              {submitError && (
                <div className="p-2.5 bg-red-950/50 border border-red-700/70 text-red-200 text-[11px]">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#FFE600] hover:bg-yellow-400 disabled:opacity-60 text-black font-extrabold uppercase text-xs tracking-wider rounded-none transition-colors mt-2 cursor-pointer"
              >
                {submitting ? "Sending Inquiry..." : "Confirm Reservation Inquiry"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
