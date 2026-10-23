/**
 * Global utility to disable mouse-wheel scrolling value changes across all numeric input fields.
 * Prevents accidental data alteration when scrolling forms, modals, or pages.
 * 
 * In standard browsers (Chromium, Firefox, Safari), focused <input type="number"> elements
 * increment or decrement their value when the mouse wheel is scrolled. This utility intercepts
 * wheel events at both the capture and target phases and blurs the input, guaranteeing that numeric
 * values only change when users explicitly type or click.
 */
export function setupGlobalNumberInputScrollPrevention() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  // Prevent multiple initializations
  if (window.__numberInputScrollPreventionActive) return;
  window.__numberInputScrollPreventionActive = true;

  const isNumberInput = (el) => {
    return el && el.tagName === "INPUT" && el.type === "number";
  };

  const handleWheel = (event) => {
    const target = event.target;
    const active = document.activeElement;

    if (isNumberInput(target)) {
      // Prevent browser default number step up / step down
      event.preventDefault();
      event.stopPropagation();
      target.blur();
    } else if (isNumberInput(active)) {
      // If a number input is focused while wheel is scrolled anywhere
      active.blur();
    }
  };

  // Intercept in capture phase on both window and document
  window.addEventListener("wheel", handleWheel, { capture: true, passive: false });
  document.addEventListener("wheel", handleWheel, { capture: true, passive: false });

  // Layer 2: Direct listener on focusin to catch dynamically created or portal inputs
  document.addEventListener(
    "focusin",
    (e) => {
      const target = e.target;
      if (isNumberInput(target) && !target._hasWheelPreventListener) {
        target._hasWheelPreventListener = true;
        target.addEventListener(
          "wheel",
          (event) => {
            event.preventDefault();
            event.stopPropagation();
            target.blur();
          },
          { passive: false }
        );
      }
    },
    true
  );
}

// Automatically invoke on import to ensure immediate activation
setupGlobalNumberInputScrollPrevention();
