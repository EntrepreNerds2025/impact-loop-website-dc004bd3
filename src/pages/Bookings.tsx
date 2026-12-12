import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, BrainCircuit, Calendar, Camera, Clock, MessageSquare, Repeat2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import StudioLayout from "@/components/layout/StudioLayout";
import ui from "@/components/home/Home.module.css";
import s from "@/components/bookings/Booking.module.css";
import portrait from "@/assets/founder/rovonn-avatar.png";
import { setSEO, resetSEO } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import StepIndicator from "@/components/bookings/StepIndicator";
import IntakeForm from "@/components/bookings/IntakeForm";
import AvailabilityPicker from "@/components/bookings/AvailabilityPicker";
import type { AvailabilitySlot, BookingLeadRecord } from "@/components/bookings/types";
import {
  BOOKING_CALL_TYPES,
  BOOKING_STEPS,
  getCallTypeConfig,
  normalizeCallType,
  type BookingCallType,
} from "@/lib/booking";

const callTypeIcons = {
  strategy: MessageSquare,
  "story-capture": Camera,
  visibility: Repeat2,
  "adapt-advisory": BrainCircuit,
  diagnostic: MessageSquare,
  workshop: Calendar,
  pilot: Clock,
} as const;

const Bookings = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCallType = normalizeCallType(searchParams.get("type"));
  const preselectedSessionType = searchParams.get("session");

  const [scheduling, setScheduling] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bookingLead, setBookingLead] = useState<BookingLeadRecord | null>(null);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);

  useEffect(() => {
    setSEO({
      title: "Book a Call - Impact Loop",
      description:
        "Book an Impact Strategy, Story Capture, Visibility System, or ADAPT Advisory call with Impact Loop.",
      ogType: "website",
    });
    return resetSEO;
  }, []);

  const selectedCallConfig = selectedCallType ? getCallTypeConfig(selectedCallType) : null;
  const currentStep = !selectedCallType ? 1 : scheduling && bookingLead?.call_type === selectedCallType ? 3 : 2;
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setScheduling(false);
    setBookingLead(null);
    setSaving(false);
  }, [selectedCallType]);

  useEffect(() => {
    if (currentStep !== 1) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [currentStep]);

  function changeType(callType?: BookingCallType) {
    const params = new URLSearchParams(searchParams);
    if (callType) params.set("type", callType);
    else params.delete("type");
    if (callType !== "adapt-advisory") params.delete("session");
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const handleIntakeComplete = (lead: BookingLeadRecord) => {
    setBookingLead(lead);
    setScheduling(true);
  };

  const handleConfirmSlot = async (slot: AvailabilitySlot) => {
    if (!bookingLead?.id) {
      toast.error("Please complete the intake form first.");
      return;
    }

    setIsCreatingBooking(true);

    try {
      const { data, error } = await supabase.functions.invoke("create-booking", {
        body: {
          booking_lead_id: bookingLead.id,
          selected_slot: slot.start_utc,
        },
      });

      if (error) throw new Error(error.message || "Failed to book this slot.");

      const booking = data?.booking;
      if (!booking?.cancel_token || !booking?.scheduled_at) {
        throw new Error("Booking response is missing required details.");
      }

      const params = new URLSearchParams({
        token: booking.cancel_token,
        scheduled: booking.scheduled_at,
        callType: booking.call_type || selectedCallType || "diagnostic",
        callTypeLabel: booking.call_type_label || selectedCallConfig?.title || "Impact Loop Call",
        challenge: booking.challenge_type || bookingLead.challenge_type,
        name: booking.full_name || bookingLead.full_name,
        meeting: booking.meeting_link || "",
      });

      toast.success("Booking confirmed.");
      navigate(`/booking-confirmed?${params.toString()}`);
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Could not complete booking.");
    } finally {
      setIsCreatingBooking(false);
    }
  };

  return (
    <StudioLayout>
      <div className={ui.shell}>
        <StepIndicator steps={BOOKING_STEPS} currentStep={currentStep} />
        <section className={s.booking}>
          <div className={s.intro}>
            <p className={ui.eyebrow}><span className={ui.mark} />Start a project</p>
            <h1 ref={heading} tabIndex={-1}>
              {selectedCallConfig ? selectedCallConfig.title : <>Let’s find the<br /><em>right call.</em></>}
            </h1>
            {selectedCallConfig && <strong>{selectedCallConfig.durationLabel}</strong>}
            <p>{selectedCallConfig?.description ?? "Choose the conversation that fits your project. You’ll share a few details, then pick a time that works for you."}</p>
            {selectedCallType === "strategy" && <p>You’ll leave with a plan for what to measure next, whether or not you work with us.</p>}
            {selectedCallConfig && currentStep === 2 && (
              <button className={ui.underline} onClick={() => changeType()} disabled={saving}>
                <ArrowLeft /> Change call type
              </button>
            )}
            <div className={s.host}>
              <img src={portrait} alt="" />
              <p>Rovonn Russell<span>Founder, Impact Loop</span></p>
            </div>
          </div>
          {!selectedCallType ? (
            <div className={s.options}>
              {BOOKING_CALL_TYPES.map(type => {
                const Icon = callTypeIcons[type.id];
                return (
                  <button key={type.id} onClick={() => changeType(type.id)}>
                    <Icon aria-hidden />
                    <span>
                      <strong>{type.title}</strong>
                      <small>{type.durationLabel}</small>
                      {type.description}
                    </span>
                    <ArrowUpRight aria-hidden />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className={s.panel}>
              <div hidden={currentStep !== 2}>
                <IntakeForm key={selectedCallType} callType={selectedCallType}
                  callDurationMin={selectedCallConfig.durationMinutes} onSaving={setSaving}
                  preselectedSessionType={preselectedSessionType} onComplete={handleIntakeComplete} />
              </div>
              {currentStep === 3 && (
                <>
                  <AvailabilityPicker durationMinutes={selectedCallConfig.durationMinutes}
                    onConfirm={handleConfirmSlot} confirmLabel={isCreatingBooking ? "Booking…" : "Confirm booking"} />
                  <button className={s.edit} onClick={() => setScheduling(false)} disabled={isCreatingBooking}>
                    <ArrowLeft size={17} /> Review your details
                  </button>
                </>
              )}
            </div>
          )}
        </section>
        <p className={s.contact}>Not sure which call to choose? <a href="mailto:info@impactloop.ca">Email info@impactloop.ca</a></p>
      </div>
    </StudioLayout>
  );
};

export default Bookings;
