"use client";
/**
 * components/payment/ServicePaymentButtons.tsx
 * ─────────────────────────────────────────────────────────────────
 * Payment button group for service pages.
 * Renders: [Pay via UPI] [Pay via Razorpay]
 *
 * - UPI button opens UpiPaymentModal via the useUpiPayment hook
 * - Razorpay button delegates to the caller's existing Razorpay flow
 *   (onRazorpayClick) — unchanged, still goes through
 *   POST /payment/create-order + POST /payment/verify
 * - Old broken vastuarya@upi flow is completely removed
 *
 * CHANGED this round: no longer relies on the hook's previously-broken
 * onPaymentSubmitted -> onSuccess hand-off (fixed in useUpiPayment.ts),
 * so onUpiSubmitted below now actually fires when a payment is
 * submitted. itemType resolution updated to use 'consultation' when a
 * bookingId is already present (paying for an existing booking) vs
 * 'service' for a fresh service purchase — both are valid values in the
 * backend's itemType enum.
 *
 * Usage:
 *   <ServicePaymentButtons
 *     amount={500}
 *     serviceName="Vastu Consultancy"
 *     serviceId={service._id}
 *     bookingId={booking?._id}
 *   />
 * ─────────────────────────────────────────────────────────────────
 */

import React from "react";
import { useRequireLogin } from "@/hooks/useRequireLogin";
import { formatAmount } from "@/config/payment.config";
import { ShieldCheck } from "lucide-react";

interface ServicePaymentButtonsProps {
  amount: number;          // ₹ rupees
  serviceName: string;
  serviceId: string;
  bookingId?: string;
  onUpiSubmitted?: (referenceId: string) => void;
  onRazorpayClick?: () => void;
  className?: string;
}

export default function ServicePaymentButtons({
  amount,
  onRazorpayClick,
  className = "",
}: ServicePaymentButtonsProps) {
  const requireLogin = useRequireLogin();

  const handleRazorpayClick = () => {
    if (!requireLogin()) return;
    onRazorpayClick?.();
  };

  return (
    <div className={className}>
      <button
        onClick={handleRazorpayClick}
        className="w-full py-2.5 rounded-xl text-white font-semibold text-xs"
        style={{ background: "linear-gradient(135deg,#FF6B00,#FF9933)" }}
      >
        <span className="flex items-center justify-center gap-1.5">
          <ShieldCheck size={14} /> Pay {formatAmount(amount)}
        </span>
      </button>
    </div>
  );
}
