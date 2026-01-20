document.addEventListener("DOMContentLoaded", () => {

  /* =====================
     CONFIG
  ===================== */
  const API_BASE = "";

  /* =====================
     STATE
  ===================== */
  let amount = 0;
  let userData = {};

  /* =====================
     ELEMENTS
  ===================== */
  const step1 = document.getElementById("step1");
  const step2 = document.getElementById("step2");
  const step3 = document.getElementById("step3");

  const continueBtn = document.getElementById("toStep2");
  const form = document.getElementById("bookingForm");

  const backBtn = document.getElementById("backToStep2");
  const finalConfirmBtn = document.getElementById("finalConfirm");

  const bookingIdBox = document.querySelector(".booking-id");

  const amountInput = document.getElementById("purchaseAmount");
  const presetButtons = document.querySelectorAll(".amount-presets button");
  const steps = document.querySelectorAll(".step");
  const MIN_AMOUNT = 200;
  const MAX_AMOUNT = 15000;

  function setActiveStep(stepIndex) {
  steps.forEach((s, i) => {
    s.classList.toggle("active", i === stepIndex);
  });
}

  amountInput.addEventListener("input", () => {
  const value = Number(amountInput.value);

  if (!value || value < MIN_AMOUNT || value > MAX_AMOUNT) {
    amountInput.classList.add("invalid");
    continueBtn.disabled = true;
    continueBtn.style.opacity = "0.5";
    continueBtn.style.cursor = "not-allowed";
  } else {
    amountInput.classList.remove("invalid");
    continueBtn.disabled = false;
    continueBtn.style.opacity = "1";
    continueBtn.style.cursor = "pointer";
  }
});


// Disable continue initially
continueBtn.disabled = true;
continueBtn.style.opacity = "0.5";


  /* =====================
     PRESET BUTTONS
  ===================== */
  presetButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    amountInput.value = btn.dataset.value;
    validateAmountUI();
  });
});

/* =====================
     AMOUNT VALIDATION
  ===================== */
  function validateAmountUI() {
  const value = Number(amountInput.value);

  if (!value || value < 200 || value > 15000) {
    amountInput.style.border = "2px solid #ef4444";
    continueBtn.disabled = true;
    continueBtn.style.opacity = "0.5";
    continueBtn.style.cursor = "not-allowed";
    return false;
  } else {
    amountInput.style.border = "";
    continueBtn.disabled = false;
    continueBtn.style.opacity = "1";
    continueBtn.style.cursor = "pointer";
    return true;
  }
}

amountInput.addEventListener("input", validateAmountUI);

  /* =====================
     GO TO STEP 2
  ===================== */
  continueBtn.addEventListener("click", () => {
    amount = Number(amountInput.value);

    if (!validateAmountUI()) return;

    step1.classList.remove("active");
    step2.classList.add("active");
    setActiveStep(1);
    steps[0].classList.remove("active"); // remove highlight from 1
    steps[1].classList.add("active");    // highlight 2

  });

  /* =====================
     FORM SUBMIT → STEP 3
  ===================== */
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();

    // ✅ TELEGRAM
    const telegram = document.getElementById("telegram").value.trim();

    if (!name || !email || !phone || !telegram) {
      alert("Please fill all details including Telegram ID");
      return;
    }

    userData = { name, email, phone, telegram };

    document.getElementById("confirmPackage").innerText = "Custom Amount";
    document.getElementById("confirmPrice").innerText = `$${amount}`;
    document.getElementById("confirmName").innerText = name;
    document.getElementById("confirmEmail").innerText = email;
    document.getElementById("confirmPhone").innerText = phone;

    // ✅ SHOW TELEGRAM IN STEP 3
    const telegramEl = document.getElementById("confirmTelegram");
    if (telegramEl) telegramEl.innerText = telegram;

    if (bookingIdBox) bookingIdBox.style.display = "none";

    step2.classList.remove("active");
    step3.classList.add("active");
    setActiveStep(2);
    steps[1].classList.remove("active"); // remove highlight from 2
    steps[2].classList.add("active");    // highlight 3

  });

  /* =====================
     BACK TO STEP 2
  ===================== */
  backBtn.addEventListener("click", () => {
  step3.classList.remove("active");
  step2.classList.add("active");
  setActiveStep(1);
  steps[2].classList.remove("active"); // remove highlight from 3
  steps[1].classList.add("active");    // highlight 2

  });

  const backToStep1 = document.getElementById("backToStep1");

if (backToStep1) {
  backToStep1.addEventListener("click", () => {
    step2.classList.remove("active");
    step1.classList.add("active");
    setActiveStep(0);
  });
}

  /* =====================
     FINAL CONFIRM → API CALL
  ===================== */
  finalConfirmBtn.addEventListener("click", async () => {

    finalConfirmBtn.disabled = true;
    finalConfirmBtn.innerText = "Booking...";

    try {
      const res = await fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: userData.name,
          email: userData.email,
          phone: userData.phone,
          telegram: userData.telegram, // ✅ TELEGRAM SENT
          packageName: "Custom",
          amount
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Booking failed");
      }

      if (bookingIdBox) bookingIdBox.style.display = "flex";
      document.getElementById("confirmBookingId").innerText =
        data.bookingId || "Generated";

      finalConfirmBtn.innerText = "Booked ✓";

    } catch (error) {
      console.error("Booking Error:", error);
      alert(error.message || "Server error. Please try again.");

      finalConfirmBtn.disabled = false;
      finalConfirmBtn.innerText = "Confirm Booking ✓";
    }
  });

});
