export function validateOrder({ name, email, amount }) {
  if (!name || !email || !amount) {
    return "All fields are required";
  }

  if (!email.includes("@")) {
    return "Invalid email format";
  }

  if (amount <= 0) {
    return "Amount must be greater than 0";
  }

  return ""; // means no errors
}
