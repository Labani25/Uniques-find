// Initialize Stripe with your public key
const stripe = Stripe("pk_test_yourPublicKeyHere"); // Replace with your Stripe publishable key

document.addEventListener("DOMContentLoaded", async () => {
  const elements = stripe.elements();
  const cardElement = elements.create("card");
  cardElement.mount("#card-element");

  const form = document.getElementById("payment-form");
  const message = document.getElementById("payment-message");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Send request to your backend to create a PaymentIntent
    const response = await fetch("http://localhost:3000/create-payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name.value,
        email: form.email.value,
        amount: 4999 // Amount in cents ($49.99)
      }),
    });

    const { clientSecret } = await response.json();

    // Confirm card payment
    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
        billing_details: {
          name: form.name.value,
          email: form.email.value,
        },
      },
    });

    if (error) {
      message.textContent = error.message;
      message.style.color = "red";
    } else if (paymentIntent.status === "succeeded") {
      message.textContent = "✅ Payment successful! Thank you for your purchase.";
      message.style.color = "green";
      form.reset();
      cardElement.clear();
    }
  });
});
