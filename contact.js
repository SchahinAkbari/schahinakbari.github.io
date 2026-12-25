"use strict";

// The public Apps Script deployment URL is the only delivery configuration on the site.
const endpoint = "https://script.google.com/macros/s/AKfycbwLl4RsKG9r-CN4zgRzT5TT4Z3l5gvuF4whA6zIPRO285GrjcBO3V4tromkqYmR81uy6A/exec";
const form = document.getElementById("contact-form");
const message = form.elements.message;
const email = form.elements.email;
const count = document.getElementById("word-count");
const wordError = document.getElementById("word-error");
const statusLine = document.getElementById("send-status");
const send = form.querySelector("button");
const wordLimit = 110;
let sending = false;
let requestId;

function validateFields() {
  const words = message.value.match(/\S+/g)?.length || 0;
  const excess = words - wordLimit;
  count.textContent = words + " / " + wordLimit + " words";
  count.classList.toggle("over-limit", excess > 0);
  wordError.textContent = excess > 0
    ? "Please remove " + excess + (excess === 1 ? " word." : " words.")
    : "";
  message.setCustomValidity(!words ? "Please enter a message." : wordError.textContent);
  const validEmail = /^[a-z0-9.!#$%&'*+/=?^_{}|~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;
  email.setCustomValidity(email.value && !validEmail.test(email.value)
    ? "Please enter a complete email address." : "");
  send.disabled = !endpoint || sending || excess > 0;
}

form.addEventListener("input", () => {
  requestId = null;
  statusLine.textContent = "";
  validateFields();
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  validateFields();
  if (send.disabled || !form.reportValidity()) return;

  const data = new URLSearchParams(new FormData(form));
  // A retry after a network interruption should not send the same message twice.
  requestId ??= crypto.randomUUID();
  data.set("requestId", requestId);
  sending = true;
  send.disabled = message.readOnly = email.readOnly = true;
  send.querySelector("span").textContent = "Sending…";
  statusLine.classList.remove("success");
  statusLine.textContent = "";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: data,
      credentials: "omit",
      signal: controller.signal
    });
    if (!response.ok) throw new Error("Delivery failed");
    const result = await response.json();
    if (result.status === "sent") {
      form.reset();
      requestId = null;
      statusLine.classList.add("success");
      statusLine.textContent = "Thank you! Your message has been sent.";
    } else if (result.status === "invalid") {
      statusLine.textContent = "Please check your message and email address.";
    } else {
      statusLine.textContent = "The contact form is busy. Please try again later.";
    }
  } catch {
    statusLine.textContent = "Delivery could not be confirmed. Your message is still here. Please try again.";
  } finally {
    clearTimeout(timeout);
    sending = message.readOnly = email.readOnly = false;
    send.querySelector("span").textContent = "Send message";
    validateFields();
  }
});

validateFields();
if (!endpoint) statusLine.textContent = "This form is not yet accepting messages.";
