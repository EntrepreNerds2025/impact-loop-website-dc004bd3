import { Check } from "lucide-react";
import s from "./Booking.module.css";

type StepIndicatorProps = {
  steps: readonly string[];
  currentStep: number;
};

export default function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <ol className={s.steps} aria-label="Booking progress">
      {steps.map((label, i) => (
        <li key={label} aria-current={currentStep === i + 1 ? "step" : undefined}>
          <span>{i + 1 < currentStep ? <Check size={16} aria-label="Completed" /> : i + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}
