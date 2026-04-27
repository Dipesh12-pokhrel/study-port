const body = document.body;
const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");
const themeToggle = document.getElementById("themeToggle");
const scrollTopBtn = document.getElementById("scrollTop");

const bookingType = document.getElementById("bookingType");
const peopleInput = document.getElementById("people");
const priceText = document.getElementById("priceText");
const previewBtn = document.getElementById("previewBtn");
const bookingForm = document.getElementById("bookingForm");
const bookingMessage = document.getElementById("bookingMessage");
const summaryList = document.getElementById("summaryList");

const contactForm = document.getElementById("contactForm");
const contactFormMessage = document.getElementById("contactFormMessage");

const authModal = document.getElementById("authModal");
const openAuth = document.getElementById("openAuth");
const closeAuth = document.getElementById("closeAuth");
const tabButtons = document.querySelectorAll(".tab");
const tabPanes = document.querySelectorAll(".tab-pane");

const PRICING = {
  single: 500,
  group: 1600,
};

function formatNPR(amount) {
  return `NPR ${amount.toLocaleString("en-NP")}`;
}

function calculatePrice() {
  const type = bookingType.value;
  const people = Number(peopleInput.value) || 1;

  let total = PRICING.single;

  if (type === "single") {
    total = PRICING.single * people;
  } else {
    // Group booking has a base package price and a per-person increment above 4.
    total = PRICING.group;
    if (people > 4) {
      total += (people - 4) * 250;
    }
  }

  priceText.textContent = `Estimated Price: ${formatNPR(total)}`;
  return total;
}

function validateBookingForm() {
  const fields = ["name", "email", "phone", "date", "timeSlot", "people"];
  let valid = true;

  fields.forEach((id) => {
    const el = document.getElementById(id);
    el.classList.remove("error");

    if (!el.value.trim()) {
      valid = false;
      el.classList.add("error");
    }
  });

  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const people = Number(peopleInput.value);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const phoneOk = /^(?:\+977[-\s]?)?(97|98)\d{8}$/.test(phone);
  const peopleOk = Number.isInteger(people) && people >= 1 && people <= 20;

  if (!emailOk) {
    valid = false;
    document.getElementById("email").classList.add("error");
  }

  if (!phoneOk) {
    valid = false;
    document.getElementById("phone").classList.add("error");
  }

  if (!peopleOk) {
    valid = false;
    peopleInput.classList.add("error");
  }

  const dateInput = document.getElementById("date");
  const selectedDate = new Date(dateInput.value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (selectedDate < today) {
    valid = false;
    dateInput.classList.add("error");
  }

  return valid;
}

function buildBookingSummary() {
  const totalPrice = calculatePrice();
  const bookingData = {
    Name: document.getElementById("name").value.trim(),
    Email: document.getElementById("email").value.trim(),
    Phone: document.getElementById("phone").value.trim(),
    Type: bookingType.value === "single" ? "Single Booking" : "Group Booking",
    Date: document.getElementById("date").value,
    Slot: document.getElementById("timeSlot").value,
    People: peopleInput.value,
    Price: formatNPR(totalPrice),
  };

  summaryList.innerHTML = "";

  Object.entries(bookingData).forEach(([key, value]) => {
    const li = document.createElement("li");
    li.textContent = `${key}: ${value || "-"}`;
    summaryList.appendChild(li);
  });
}

function resetMessage(element) {
  element.textContent = "";
  element.style.color = "";
}

menuToggle?.addEventListener("click", () => {
  siteNav.classList.toggle("open");
});

document.querySelectorAll(".site-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    siteNav.classList.remove("open");
  });
});

themeToggle?.addEventListener("click", () => {
  body.classList.toggle("dark");

  const icon = themeToggle.querySelector("i");
  icon.classList.toggle("fa-moon");
  icon.classList.toggle("fa-sun");

  localStorage.setItem("studyport-theme", body.classList.contains("dark") ? "dark" : "light");
});

window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("studyport-theme");
  if (savedTheme === "dark") {
    body.classList.add("dark");
    themeToggle.querySelector("i").classList.replace("fa-moon", "fa-sun");
  }

  // Restrict past-date selection on booking form.
  const dateInput = document.getElementById("date");
  dateInput.min = new Date().toISOString().split("T")[0];

  calculatePrice();
});

[bookingType, peopleInput].forEach((field) => {
  field?.addEventListener("input", () => {
    calculatePrice();
  });
});

previewBtn?.addEventListener("click", () => {
  resetMessage(bookingMessage);

  if (!validateBookingForm()) {
    bookingMessage.textContent = "Please fill valid booking details before preview.";
    bookingMessage.style.color = "#c53030";
    return;
  }

  buildBookingSummary();
  bookingMessage.textContent = "Booking preview updated.";
  bookingMessage.style.color = "#1f9d55";
});

bookingForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  resetMessage(bookingMessage);

  if (!validateBookingForm()) {
    bookingMessage.textContent = "Booking failed. Please correct highlighted fields.";
    bookingMessage.style.color = "#c53030";
    return;
  }

  buildBookingSummary();
  bookingMessage.textContent = "Booking confirmed successfully. A confirmation email will be sent shortly.";
  bookingMessage.style.color = "#1f9d55";
  bookingForm.reset();
  peopleInput.value = 1;
  calculatePrice();
});

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  resetMessage(contactFormMessage);

  const name = document.getElementById("contactName");
  const email = document.getElementById("contactEmail");
  const message = document.getElementById("contactMessage");

  [name, email, message].forEach((field) => field.classList.remove("error"));

  let valid = true;
  if (!name.value.trim()) {
    valid = false;
    name.classList.add("error");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    valid = false;
    email.classList.add("error");
  }

  if (message.value.trim().length < 10) {
    valid = false;
    message.classList.add("error");
  }

  if (!valid) {
    contactFormMessage.textContent = "Please provide valid contact details and a message of at least 10 characters.";
    contactFormMessage.style.color = "#c53030";
    return;
  }

  contactFormMessage.textContent = "Thanks for contacting StudyPort. We will get back to you soon.";
  contactFormMessage.style.color = "#1f9d55";
  contactForm.reset();
});

openAuth?.addEventListener("click", () => {
  authModal.classList.add("open");
  authModal.setAttribute("aria-hidden", "false");
});

closeAuth?.addEventListener("click", () => {
  authModal.classList.remove("open");
  authModal.setAttribute("aria-hidden", "true");
});

authModal?.addEventListener("click", (event) => {
  if (event.target === authModal) {
    authModal.classList.remove("open");
    authModal.setAttribute("aria-hidden", "true");
  }
});

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    tabButtons.forEach((btn) => btn.classList.remove("active"));
    tabPanes.forEach((pane) => pane.classList.remove("active"));

    button.classList.add("active");
    const target = document.getElementById(button.dataset.target);
    target.classList.add("active");
  });
});

window.addEventListener("scroll", () => {
  if (window.scrollY > 500) {
    scrollTopBtn.classList.add("show");
  } else {
    scrollTopBtn.classList.remove("show");
  }
});

// Highlight currently viewed section in the navbar.
const sections = document.querySelectorAll("main section");
const navLinks = document.querySelectorAll(".site-nav a");

window.addEventListener("scroll", () => {
  let current = "";
  sections.forEach((section) => {
    const sectionTop = section.offsetTop - 120;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute("id");
    }
  });

  navLinks.forEach((link) => {
    link.classList.remove("active");
    if (link.getAttribute("href") === `#${current}`) {
      link.classList.add("active");
    }
  });
});

// Progressive reveal animation for sections.
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
